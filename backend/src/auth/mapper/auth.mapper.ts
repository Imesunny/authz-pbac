import {
  LoginSucessResponseDto,
  RegisterResponseDto,
} from '@auth/dto/response.auth.dto';

import { RegisterAuthDto } from '@auth/dto/register.auth.dto';
import { UserRole } from '@user/dto/create.user.dto';
import { RegisterEntity } from '@auth/entity/auth.register.entity';
import { UserEntity } from '@user/entity/user.entity';
import { generateUniqueId } from '@shared/utils/utils';

export class AuthMapper {
  static toLoginResponse(LoginSucessResponseDto: LoginSucessResponseDto) {
    return LoginSucessResponseDto;
  }

  static toRegisterResponse(userEntity: UserEntity): RegisterResponseDto {
    const registrationResponse = {
      userId: userEntity.userId,
    };
    return registrationResponse;
  }

  static toRegisterEntity(registerAuthDto: RegisterAuthDto): RegisterEntity {
    const registerEntity = {
      ...registerAuthDto,
      organisationId: generateUniqueId('or'),
      role: UserRole.OWNER,
      createdDate: new Date(),
      updatedDate: new Date(),
    };
    return registerEntity;
  }

  static toSignupTemplateData(
    user: RegisterEntity,
    approveLink: string,
    rejectLink: string,
  ) {
    return {
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      address: user.address,
      organisationName: user.organisationName,
      phone: user.phone,
      email: user.email,
      approveLink: approveLink,
      rejectLink: rejectLink,
    };
  }
}
