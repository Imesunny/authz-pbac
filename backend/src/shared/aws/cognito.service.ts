import { Injectable } from '@nestjs/common';
import {
  CognitoUserAttribute,
  CognitoUserPool,
  ISignUpResult,
} from 'amazon-cognito-identity-js';
import { CognitoIdentityServiceProvider } from 'aws-sdk';
import { ConfigurationService } from '@shared/configuration/configuration.service';
import {
  BadRequestHTTPException,
  ConflictHTTPException,
  InternalServerHTTPException,
} from '@shared/error/error';
import { RegisterEntity } from '@auth/entity/auth.register.entity';
import { UserRole } from '@user/dto/create.user.dto';
import { AdminGetUserResponse } from 'aws-sdk/clients/cognitoidentityserviceprovider';
import { LoggerService } from '@shared/logger/logger';

export class CognitoEntity {
  phone: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  email: string;
  address: string;
  organisationName: string;
  organisationId: string;
  password: string;
  createdDate: Date;
  updatedDate: Date;
}

export class CognitoMapper {
  static toCognitoAddUserData(
    cognitoEntity: CognitoEntity,
    isVerifiedByAdmin = '1',
  ): CognitoUserAttribute[] {
    const {
      firstName,
      lastName,
      organisationName,
      role,
      email,
      address,
      organisationId,
    } = cognitoEntity;

    return [
      new CognitoUserAttribute({
        Name: 'given_name',
        Value: firstName,
      }),
      new CognitoUserAttribute({
        Name: 'family_name',
        Value: lastName,
      }),
      new CognitoUserAttribute({
        Name: 'email',
        Value: email,
      }),
      new CognitoUserAttribute({
        Name: 'address',
        Value: address,
      }),
      new CognitoUserAttribute({
        Name: 'updated_at',
        Value: Date.now().toString(),
      }),
      new CognitoUserAttribute({
        Name: 'custom:created_at',
        Value: Date.now().toString(),
      }),
      new CognitoUserAttribute({
        Name: 'custom:isVerifiedByAdmin',
        Value: isVerifiedByAdmin,
      }),
      new CognitoUserAttribute({
        Name: 'custom:organisationName',
        Value: organisationName,
      }),
      new CognitoUserAttribute({
        Name: 'custom:organisationId',
        Value: organisationId,
      }),
      new CognitoUserAttribute({
        Name: 'custom:role',
        Value: role,
      }),
    ];
    //  return registerAuthDto;
  }

  static toCognitoEntity(registerEntity: RegisterEntity): CognitoEntity {
    const cognitoEntity = {
      ...registerEntity,
    };
    return cognitoEntity;
  }
}

@Injectable()
export class CognitoService {
  private userPool: CognitoUserPool;
  private readonly logger = new LoggerService(CognitoService.name);
  private cognito: CognitoIdentityServiceProvider;

  constructor(private configurationService: ConfigurationService) {
    this.userPool = new CognitoUserPool({
      UserPoolId: this.configurationService.cognito().userPoolId,
      ClientId: this.configurationService.cognito().clientId,
    });

    // Only initialize if AWS credentials are available
    const awsConfig = this.configurationService.aws();
    if (awsConfig?.accessKeyID && awsConfig?.secretAccessKey) {
      this.cognito = new CognitoIdentityServiceProvider({
        region: this.configurationService.cognito().region,
        accessKeyId: awsConfig.accessKeyID,
        secretAccessKey: awsConfig.secretAccessKey,
      });
    } else {
      console.warn('AWS credentials not found - CognitoService will not work');
    }
  }

  static exceptionMapper(err: Error) {
    switch (err?.name) {
      case 'UsernameExistsException':
        return ConflictHTTPException(
          'An account with the given phone number already exists. Kindly login',
        );

      case 'InvalidPasswordException':
        return BadRequestHTTPException(
          'Password must be at least 8 characters long and contain at least 1 number, 1 special character, 1 uppercase letter, and 1 lowercase letter.',
        );
      default:
        return InternalServerHTTPException(err?.message);
    }
  }

  async registerUserToPool(
    cognitoEntity: CognitoEntity,
    isVerifiedByAdmin = '1',
  ): Promise<ISignUpResult> {
    const { password, phone } = cognitoEntity;

    const cognitoUserttributeList: CognitoUserAttribute[] =
      CognitoMapper.toCognitoAddUserData(cognitoEntity, isVerifiedByAdmin);
    return new Promise((resolve, reject) => {
      this.userPool.signUp(
        phone,
        password,
        cognitoUserttributeList,
        [],
        (err: Error, result) => {
          if (!result) {
            reject(CognitoService.exceptionMapper(err));
          } else {
            resolve(result);
          }
        },
      );
    });
  }

  async setVerifiedByAdmin(
    username: string,
    isVerified: string,
  ): Promise<string> {
    try {
      const params = {
        UserPoolId: this.configurationService.cognito().userPoolId,
        Username: username,
        UserAttributes: [
          {
            Name: 'custom:isVerifiedByAdmin',
            Value: isVerified,
          },
        ],
      };

      const cognitoIdentityServiceProvider = new CognitoIdentityServiceProvider({
        region: this.configurationService.cognito().region,
        accessKeyId: this.configurationService.aws().accessKeyID,
        secretAccessKey: this.configurationService.aws().secretAccessKey,
      });

      await cognitoIdentityServiceProvider
        .adminUpdateUserAttributes(params)
        .promise();

      return 'OK';
    } catch (error) {
      this.logger.Error('Error updating user attributes:', error);
      return 'Update failed';
    }
  }

  async getUserFromPool(
    sub: string,
  ): Promise<AdminGetUserResponse | undefined> {
    const param = {
      UserPoolId: this.configurationService.cognito().userPoolId,
      Username: sub,
    };

    try {
      return await this.cognito.adminGetUser(param).promise();
    } catch (err) {
      this.logger.Error('error during fetching cognito user: ', err);
    }
  }
}
