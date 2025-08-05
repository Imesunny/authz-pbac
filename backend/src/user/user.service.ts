import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { ISignUpResult } from 'amazon-cognito-identity-js';
import {
  OrganisationEntity,
  CreateOrganisationEntity,
} from '@user/entity/user.entity';
import { CognitoIdentityServiceProvider } from 'aws-sdk';
import { CognitoService } from '@shared/aws/cognito.service';
import { UserEntity } from '@user/entity/user.entity';
import { ConfigurationService } from '@shared/configuration/configuration.service';
import { UserRepo } from '@user/repo/user.repo';
import { CognitoEntity } from '@shared/aws/cognito.service';
import { UserMapper } from '@user/mapper/user.mapper';
import { ReqUser } from '@auth/dto/login.auth.dto';
import {
  UserResponseDto,
  UserRole,
  UpdateUserDto,
} from '@user/dto/create.user.dto';
import {
  BadRequestHTTPException,
  NoContentHTTPException,
} from '@shared/error/error';
import { SnsClient } from '@external/sns/sns.client';
import { WhatsAppService } from '@channel/whatsapp/whats-app.service';
import { OrganisationService } from '@organisation/organisation.service';
import { LoggerService } from '@shared/logger/logger';

@Injectable()
export class UserService {
  private readonly cognito: CognitoIdentityServiceProvider;
  private readonly logger = new LoggerService(UserService.name);

  constructor(
    private configService: ConfigurationService,
    private userRepo: UserRepo,
    private cognitoService: CognitoService,
    private snsClient: SnsClient,
    @Inject(forwardRef(() => WhatsAppService))
    private whatsAppService: WhatsAppService,
    private orgService: OrganisationService,
  ) {
    this.cognito = new CognitoIdentityServiceProvider({
      region: this.configService.cognito().region,
      accessKeyId: this.configService.aws().accessKeyID,
      secretAccessKey: this.configService.aws().secretAccessKey,
    });
  }

  async create(user: UserEntity): Promise<UserEntity> {
    return this.userRepo.createUser(user);
  }

  async createOrgUser(
    idUser: string,
    organisationId: string,
    cog: CognitoEntity,
    roles: UserRole[],
  ): Promise<UserEntity> {
          // BYPASS COGNITO FOR API KEY TESTING
      if (idUser === 'api-key-user' || !this.configService.aws()?.accessKeyID) {
        console.log('Bypassing Cognito - creating user directly in database');

        const mockUserSub = 'mock-' + Date.now();
        
        // Create user entity
        const userEntity = UserMapper.toCreateOrgUserEntity(
          idUser,
          mockUserSub,
          organisationId,
          roles,
        );
        
        // Store the actual user data in the database
        const user = await this.userRepo.createUser(userEntity);

        console.log('Created mock user:', user.id);
        return user;
      }

    // Your existing Cognito logic continues here...
    const params = {
      UserPoolId: this.configService.cognito().userPoolId,
      Filter: `phone_number = "${cog.phone}"`,
    };

    const cognitoUsers = await this.cognito.listUsers(params).promise();
    if (cognitoUsers.Users?.length) {
      const userId = cognitoUsers.Users[0].Username;
      const user = await this.userRepo.getUser(userId as string);
      const orgs = user.orgs;
      const org = orgs.find((or) => or.organisationId === organisationId);
      if (org) {
        throw BadRequestHTTPException(
          `User already exists in this organisation`,
        );
      }
      if (roles.includes(UserRole.OWNER)) {
        try {
          this.userRepo.makePrevoiusOwnerToAdmin(organisationId);
        } catch (error) {
          this.logger.Error(
            `failed to update previous owner role to admin`,
            error.stack,
          );
        }
      }
      orgs.push({ organisationId, assingedRoles: roles });
      user.orgs = orgs;
      delete user.id;
      const organisation = await this.orgService.getOrganisation(
        organisationId,
      );
      const param = {
        UserPoolId: this.configService.cognito().userPoolId,
        Filter: `sub = "${idUser}"`,
      };

      const invitedUser = await this.cognito.listUsers(param).promise();
      const invitedUserWithAttributes = UserMapper.toUserDto(
        invitedUser.Users?.[0].Attributes,
      );
      const msg = `
      Hello ${cog.firstName + ' ' + cog.lastName}
      You are invited to ${organisation.organisationName} by ${
        invitedUserWithAttributes?.firstName
      } ${invitedUserWithAttributes?.lastName}
      please login to ${this.configService.feUrl().login}
      Thanks
      Growloc`;
      const wtsMsg = UserMapper.toUserAddToAnotherOrgWhataAppMessage(
        cog.firstName,
        cog.lastName,
        `${invitedUserWithAttributes?.firstName} ${invitedUserWithAttributes?.lastName}`,
        organisation.organisationName,
        this.configService.feUrl().login,
      );
      await this.whatsAppService.sendMessageToNumber(
        cog.phone.split('+')[1],
        wtsMsg,
      );
      this.snsClient.sendSMS(cog.phone, msg);
      return this.userRepo.updateUser(userId as string, user);
    } else {
      const signUpResult: ISignUpResult =
        await this.cognitoService.registerUserToPool(cog, '0');
      const user = await this.userRepo.createUser(
        UserMapper.toCreateOrgUserEntity(
          idUser,
          signUpResult.userSub,
          organisationId,
          roles,
        ),
      );
      if (roles.includes(UserRole.OWNER)) {
        try {
          this.userRepo.makePrevoiusOwnerToAdmin(organisationId);
        } catch (error) {
          this.logger.Error(
            `failed to update previous owner role to admin`,
            error.stack,
          );
        }
      }
      if (user) {
        // const msg = `Growloc
        //             Hi ${
        //               cog.firstName + ' ' + cog.lastName
        //             }, your account has been created successfully kindly log in to verify

        //            Phone: ${cog.phone}
        //            Password: ${cog.password}
        //            Login url:${this.configService.feUrl().login}

        //           Thank you and have a nice day`;
        const wtsMsg = UserMapper.toSignupWhataAppMessage(
          cog,
          this.configService.feUrl().login,
        );
        this.whatsAppService.sendMessageToNumber(
          cog.phone.split('+')[1],
          wtsMsg,
        );
      }

      return user;
    }
  }

  async getOrgUsers(user: ReqUser): Promise<UserResponseDto[]> {
    const returnUser: UserResponseDto[] = [];
    const dbUsers = await this.userRepo.getOrgationUsers(user.organisationId);

    if (dbUsers && dbUsers.length) {
      for (const usr of dbUsers) {
        // Handle mock users (created via API key bypass)
        if (usr.userId.startsWith('mock-')) {
          // Create a mock user response for users created via bypass
          const mockUserResponse = new UserResponseDto();
          mockUserResponse.userId = usr.userId;
          mockUserResponse.firstName = 'Mock';
          mockUserResponse.lastName = 'User';
          mockUserResponse.phone = '';
          mockUserResponse.email = '';
          mockUserResponse.address = '';
          mockUserResponse.createdBy = usr.createdBy;
          mockUserResponse.createdDate = usr.createdDate;
          mockUserResponse.orgs = usr.orgs;
          mockUserResponse.roles = usr.orgs?.[0]?.assingedRoles || ['VIEWER'];
          
          returnUser.push(mockUserResponse);
          continue;
        }

        // Handle regular Cognito users
        const params = {
          UserPoolId: this.configService.cognito().userPoolId,
          Filter: `sub = "${usr.userId}"`,
        };

        try {
          const cognitoUsers = await this.cognito.listUsers(params).promise();
          if (
            cognitoUsers &&
            cognitoUsers.Users?.length &&
            cognitoUsers.Users[0]?.Attributes
          ) {
            returnUser.push(
              UserMapper.toUserResponseDto(
                cognitoUsers.Users[0]?.Attributes,
                usr,
                user.organisationId,
              ),
            );
          }
        } catch (error) {
          console.log(
            `Error fetching Cognito user ${usr.userId}:`,
            error.message,
          );
          // Skip this user if Cognito lookup fails
        }
      }
    }

    return returnUser;
  }

  async getUser(
    userId: string,
    organisationId: string,
  ): Promise<UserResponseDto> {
    let res = new UserResponseDto();
    const usr = await this.userRepo.getUser(userId);
    if (!usr) {
      throw NoContentHTTPException('User not found');
    }
    const params = {
      UserPoolId: this.configService.cognito().userPoolId,
      Filter: `sub = "${usr.userId}"`,
    };

    const cognitoUsers = await this.cognito.listUsers(params).promise();

    if (
      cognitoUsers &&
      cognitoUsers.Users?.length &&
      cognitoUsers.Users[0]?.Attributes
    ) {
      res = UserMapper.toUserResponseDto(
        cognitoUsers.Users[0]?.Attributes,
        usr,
        organisationId,
      );
    }

    return res;
  }

  async getUserName(userId: string): Promise<string> {
    const params = {
      UserPoolId: this.configService.cognito().userPoolId,
      Filter: `sub = "${userId}"`,
      AttributesToGet: ['given_name', 'family_name'],
    };

    const cognitoUsers = await this.cognito.listUsers(params).promise();
    let fullName = '';
    if (
      cognitoUsers &&
      cognitoUsers.Users?.length &&
      cognitoUsers.Users[0]?.Attributes
    ) {
      const userAttributes = cognitoUsers.Users[0].Attributes;
      const givenName =
        userAttributes.find((attr) => attr.Name === 'given_name')?.Value || '';
      const familyName =
        userAttributes.find((attr) => attr.Name === 'family_name')?.Value || '';
      fullName = `${givenName} ${familyName}`;
    }
    return fullName.trim();
  }

  async getUserNameAndPhone(
    userId: string,
  ): Promise<{ name: string; phone: string }> {
    const params = {
      UserPoolId: this.configService.cognito().userPoolId,
      Filter: `sub = "${userId}"`,
      AttributesToGet: ['given_name', 'family_name', 'phone_number'],
    };

    const cognitoUsers = await this.cognito.listUsers(params).promise();

    let fullName = '';
    let phone = '';
    if (
      cognitoUsers &&
      cognitoUsers.Users?.length &&
      cognitoUsers.Users[0]?.Attributes
    ) {
      const userAttributes = cognitoUsers.Users[0].Attributes;

      const givenName =
        userAttributes.find((attr) => attr.Name === 'given_name')?.Value || '';
      const familyName =
        userAttributes.find((attr) => attr.Name === 'family_name')?.Value || '';
      phone =
        userAttributes.find((attr) => attr.Name === 'phone_number')?.Value ||
        '';
      fullName = `${givenName} ${familyName}`;
    }
    return { name: fullName.trim(), phone };
  }

  async createOrganisation(
    org: CreateOrganisationEntity,
  ): Promise<OrganisationEntity> {
    const organisation = await this.userRepo.createOrganisation(org);

    return organisation;
  }

  async getOrganisation(organisationId: string): Promise<OrganisationEntity> {
    return this.userRepo.getOrganisation(organisationId);
  }

  async updateUserCognito(user: UpdateUserDto, userId: string): Promise<void> {
    try {
      const userAttributes: CognitoIdentityServiceProvider.AttributeType[] = [];

      if (user.firstName) {
        userAttributes.push({
          Name: 'given_name',
          Value: user.firstName,
        });
      }

      if (user.lastName) {
        userAttributes.push({
          Name: 'family_name',
          Value: user.lastName,
        });
      }

      if (userAttributes.length > 0) {
        await this.cognito
          .adminUpdateUserAttributes({
            UserPoolId: this.configService.cognito().userPoolId,
            Username: userId,
            UserAttributes: userAttributes,
          })
          .promise();

        this.logger.Log(`User  updated successfully in Cognito`);
      } else {
        this.logger.Warn(`No attributes to update for user `);
      }
    } catch (error) {
      this.logger.Error(`Failed to update user  in Cognito`, error.stack);
      throw error;
    }
  }

  async updateUser(
    userId: string,
    organisationId: string,
    user: UpdateUserDto,
  ): Promise<UserEntity> {
    const dbUser = await this.userRepo.getUser(userId);
    const userEntity = UserMapper.toUpdateUserEntity(
      userId,
      organisationId,
      user,
      dbUser,
    );
    if (user.roles.includes(UserRole.OWNER)) {
      try {
        this.userRepo.makePrevoiusOwnerToAdmin(organisationId);
      } catch (error) {
        this.logger.Error(
          `failed to update previous owner role to admin`,
          error.stack,
        );
      }
    }
    await this.updateUserCognito(user, userId);
    return this.userRepo.updateUser(userId, userEntity);
  }

  async deleteUser(userId: string, organisationId: string): Promise<void> {
    const user = await this.userRepo.getUser(userId as string);
    if (!user) {
      throw BadRequestHTTPException(`Invalid userId`);
    }
    const orgs = user.orgs;
    const updatedOrgs = orgs.filter(
      (or) => or.organisationId !== organisationId,
    );

    user.orgs = updatedOrgs;
    if (updatedOrgs.length === 0) {
      this.cognito
        .adminDeleteUser({
          UserPoolId: this.configService.cognito().userPoolId,
          Username: userId,
        })
        .promise()
        .then(() => {
          this.logger.Log('user deleted from user pool');
          this.userRepo.deleteUser(userId);
        })
        .catch((err) => this.logger.Error(`user delete error ${err}`));
    } else {
      delete user.id;
      this.userRepo.updateUser(userId as string, user);
    }
  }

  async getUsers(
    userIds: string[],
    organisationId: string,
  ): Promise<UserResponseDto[]> {
    const users: UserResponseDto[] = [];
    for (const id of userIds) {
      users.push(await this.getUser(id, organisationId));
    }
    return users;
  }
}
