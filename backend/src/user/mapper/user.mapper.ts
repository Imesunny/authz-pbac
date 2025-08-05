import { UserEntity } from '@user/entity/user.entity';
import { RegisterEntity } from '@auth/entity/auth.register.entity';
import { UserRole, CreateOrgUserDto } from '@user/dto/create.user.dto';
import {
  UserResponseDto,
  Orgs,
  UpdateUserDto,
} from '@user/dto/create.user.dto';
import { SendMessageToNumberDTO } from '@channel/whatsapp/dto/whats-app.dto';

export class UserMapper {
  static toCreateUserEntity(
    registerEntity: RegisterEntity,
    userId: string,
  ): UserEntity {
    const orgs = new Orgs();
    orgs.organisationId = registerEntity.organisationId;
    orgs.assingedRoles = [UserRole.OWNER];
    return {
      userId,

      orgs: [orgs],
      //role: UserRole.OWNER,

      // organisationId: registerEntity.organisationId,

      // firstName: registerEntity.firstName,

      // lastName: registerEntity.lastName,
      // phone: registerEntity.phone,
      // email: registerEntity.email,

      // address: registerEntity.address,

      createdBy: userId,

      //updatedBy: userId,

      createdDate: new Date(),

      //updatedDate: new Date(),
    };
  }

  static toCreateOrganisationEntity(dto: RegisterEntity, userId: string) {
    return {
      organisationId: dto.organisationId,
      organisationName: dto.organisationName,
      createdBy: userId,
      updatedBy: userId,
      createdDate: new Date(),
      updatedDate: new Date(),
    };
  }

  static toCreateOrgUserEntity(
    createdBy: string,
    userId: string,
    organisationId: string,
    roles: UserRole[],
  ) {
    return {
      userId,
      orgs: [{ organisationId, assingedRoles: roles }],
      createdBy: createdBy,
      createdDate: new Date(),
    };
  }

  static toCognitoEntity(user: CreateOrgUserDto, organisationId: string) {
    return {
      phone: user.phone,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.roles[0],
      email: 'dummy@gmail.com',
      address: 'pune',
      organisationName: 'growloc',
      organisationId: organisationId,
      password: 'Growloc@123',
      createdDate: new Date(),
      updatedDate: new Date(),
    };
  }

  static toUserResponseDto(
    attributes: any[],
    user: UserEntity,
    organisationId: string,
  ) {
    const userResponseDto = new UserResponseDto();

    for (const attribute of attributes) {
      switch (attribute.Name) {
        case 'sub':
          userResponseDto.userId = attribute.Value;
          break;
        // case 'custom:role':
        //   userResponseDto.role = attribute.Value as UserRole;
        //   break;
        // case 'custom:organisationId':
        //   userResponseDto.organisationId = attribute.Value;
        //   break;
        case 'given_name':
          userResponseDto.firstName = attribute.Value;
          break;
        case 'family_name':
          userResponseDto.lastName = attribute.Value;
          break;
        case 'phone_number':
          userResponseDto.phone = attribute.Value;
          break;
        case 'email':
          userResponseDto.email = attribute.Value;
          break;
        case 'address':
          userResponseDto.address = attribute.Value;
          break;
        case 'custom:created_at':
          userResponseDto.createdDate = new Date(parseInt(attribute.Value, 10));
          break;
        case 'custom:isVerifiedByAdmin':
          userResponseDto.createdBy = user.createdBy;
          break;
        // Add additional cases as needed for other attributes
      }
    }
    const orgs = user.orgs.find((or) => or.organisationId === organisationId);
    userResponseDto.orgs = user.orgs;
    if (orgs) {
      userResponseDto.roles = orgs?.assingedRoles;
    }
    return userResponseDto;
  }

  static toUpdateUserResponse(
    dbUser: UserEntity,
    user: CreateOrgUserDto,
  ): UserResponseDto {
    return {
      ...dbUser,
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone,
      roles: dbUser.orgs[0] ? dbUser.orgs[0].assingedRoles : [],
      // email: user.email,
      // address: user.address,
      // roles: user.roles,
    };
  }

  static toUpdateUserEntity(
    userId: string,
    organisationId: string,
    user: UpdateUserDto,
    dbUser: UserEntity,
  ) {
    const orgIdx = dbUser.orgs.findIndex(
      (or) => or.organisationId === organisationId,
    );
    if (orgIdx >= 0) {
      const org = dbUser.orgs[orgIdx];
      org.assingedRoles = user.roles;
      dbUser.orgs[orgIdx] = org;
    }
    return {
      orgs: dbUser.orgs,
      updatedDate: new Date(),
      updatedBy: userId,
    };
  }
  static toSignupWhataAppMessage(
    data: RegisterEntity,
    url: string,
  ): SendMessageToNumberDTO {
    return {
      template_name: 'user_account_create_notification',
      broadcast_name: 'user_account_create_notification',
      parameters: [
        {
          name: 'userName',
          value: data.firstName + ' ' + data.lastName,
        },
        {
          name: 'phone',
          value: data.phone,
        },
        {
          name: 'password',
          value: data.password,
        },
        {
          name: 'link',
          value: url,
        },
      ],
    };
  }

  static toUserDto(attributes: any[] | undefined) {
    if (!attributes) return;
    const userResponseDto = new UserResponseDto();

    for (const attribute of attributes) {
      switch (attribute.Name) {
        case 'sub':
          userResponseDto.userId = attribute.Value;
          break;
        case 'given_name':
          userResponseDto.firstName = attribute.Value;
          break;
        case 'family_name':
          userResponseDto.lastName = attribute.Value;
          break;
        case 'phone_number':
          userResponseDto.phone = attribute.Value;
          break;
        case 'email':
          userResponseDto.email = attribute.Value;
          break;
        case 'address':
          userResponseDto.address = attribute.Value;
          break;
        case 'custom:created_at':
          userResponseDto.createdDate = new Date(parseInt(attribute.Value, 10));
          break;
      }
    }
    return userResponseDto;
  }

  static toUserAddToAnotherOrgWhataAppMessage(
    firstName: string,
    lastName: string,
    invitedBy: string,
    organisationName: string,
    url: string,
  ): SendMessageToNumberDTO {
    return {
      template_name: 'already_user_creation_notification',
      broadcast_name: 'already_user_creation_notification',
      parameters: [
        {
          name: 'userName',
          value: firstName + ' ' + lastName,
        },
        {
          name: 'organisationName',
          value: organisationName,
        },
        {
          name: 'invitedBy',
          value: invitedBy,
        },
        {
          name: 'url',
          value: url,
        },
      ],
    };
  }
}
