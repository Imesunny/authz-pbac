import {
  Body,
  Controller,
  Post,
  Get,
  HttpCode,
  HttpStatus,
  Query,
} from '@nestjs/common';
import { RegisterAuthDto } from '@auth/dto/register.auth.dto';
import { UserEntity } from '@user/entity/user.entity';
import { AuthService } from '@auth/auth.service';
import { RegisterEntity } from '@auth/entity/auth.register.entity';
import { AuthMapper } from '@auth/mapper/auth.mapper';
import { RegisterResponseDto } from '@auth/dto/response.auth.dto';
import { SetMetadata } from '@nestjs/common';
import { BadRequestHTTPException } from '@shared/error/error';
import { SensorService } from '@sensor/sensor.service';
import { LoggerService } from '@shared/logger/logger';
import { Public } from './decorators/public.decorator';

const AllowUnauthorizedRequest = () =>
  SetMetadata('allowUnauthorizedRequest', true);
const AllowWithoutOrganisationIdHeaderRequest = () =>
  SetMetadata('allowWithoutOrganisationIdHeaderRequest', true);

@Controller('auth')
export class AuthController {
  private readonly logger = new LoggerService(AuthController.name);
  constructor(
    private readonly authService: AuthService,
    private readonly sensorService: SensorService,
  ) {}

  @HttpCode(HttpStatus.CREATED)
  @Post('register')
  @Public()
  @AllowUnauthorizedRequest()
  @AllowWithoutOrganisationIdHeaderRequest()
  async register(
    @Body() registerAuthDto: RegisterAuthDto,
  ): Promise<RegisterResponseDto> {
    const registerEntity: RegisterEntity =
      AuthMapper.toRegisterEntity(registerAuthDto);
    const userEntity: UserEntity = await this.authService.registerUser(
      registerEntity,
    );

    return AuthMapper.toRegisterResponse(userEntity);
  }

  @HttpCode(HttpStatus.OK)
  @Get('admin/approve')
  @Public()
  @AllowUnauthorizedRequest()
  @AllowWithoutOrganisationIdHeaderRequest()
  async approveUser(
    @Query('userId') userId: string,
    @Query('action') action: string,
  ): Promise<string> {
    if (!userId || !['approve', 'reject'].includes(action)) {
      throw BadRequestHTTPException('Invalid parameters');
    }

    return this.authService.setUserApprovalStatus(userId, action);
  }

  // @HttpCode(HttpStatus.OK)
  // @Post('/iot-network-device/data')
  // @AllowUnauthorizedRequest()
  // @AllowWithoutOrganisationIdHeaderRequest()
  // async ok(@Body() body: SensorDataV2Payload) {
  //   Logger.log('handling the iot network request: ', JSON.stringify(body));
  //   if (body) {
  //     const hex = body.data;
  //     if (hex && body.devEUI === 'AC1F09FFFE17157D') {
  //       const sensorData: SensorDataV2DTO = ParseNodePayload(hex);
  //       Logger.log('parse payload: ', sensorData);
  //
  //       await this.sensorService.processIOTNetworkEvent(sensorData);
  //     } else {
  //       Logger.log('payload devEUI or hex is not valid for the node');
  //       return {
  //         ok: true,
  //         message: 'dev eui or hex is not valid for node',
  //       };
  //     }
  //     return {
  //       ok: true,
  //     };
  //   }
  //   return {
  //     ok: false,
  //   };
  // }
}
