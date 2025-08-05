import { Public } from '@auth/decorators/public.decorator';
import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  SetMetadata,
} from '@nestjs/common';

const AllowUnauthorizedRequest = () =>
  SetMetadata('allowUnauthorizedRequest', true);
const AllowWithoutOrganisationIdHeaderRequest = () =>
  SetMetadata('allowWithoutOrganisationIdHeaderRequest', true);

@Controller('health')
export class HealthController {
  constructor() {}
  @Public()
  @AllowUnauthorizedRequest()
  @AllowWithoutOrganisationIdHeaderRequest()
  @Get()
  @HttpCode(HttpStatus.OK)
  async sendHealth() {
    return 'OK';
  }
}
