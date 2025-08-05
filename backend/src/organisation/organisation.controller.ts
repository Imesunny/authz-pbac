import {
  Controller,
  Get,
  Put,
  HttpCode,
  HttpStatus,
  SetMetadata,
  Body,
  Param,
  Post,
} from '@nestjs/common';
import { OrganisationService } from '@organisation/organisation.service';
import {
  OrganisationResponseDto,
  UpdateOrganisationDto,
  createChirpStackOrgDTO,
} from '@organisation/dto/organisation.dto';
import { OrganisationMapper } from '@organisation/mapper/organisation.mapper';
import { CurrentUser } from '@shared/userContext/user.decorator';
import { ReqUser } from '@auth/dto/login.auth.dto';
import { AllowUnauthorizedRequest } from '@auth/const';
import { Public } from '@auth/decorators/public.decorator';

const AllowWithoutOrganisationIdHeaderRequest = () =>
  SetMetadata('allowWithoutOrganisationIdHeaderRequest', true);

@Controller('organisations')
export class OrganisationController {
  constructor(private readonly orgService: OrganisationService) {}

  @AllowWithoutOrganisationIdHeaderRequest()
  @HttpCode(HttpStatus.OK)
  @Get()
  async getUserOrganusations(
    @CurrentUser() currentUser: ReqUser,
  ): Promise<OrganisationResponseDto[]> {
    const orgs = await this.orgService.getUserOrganisations(currentUser.idUser);
    return orgs.map((org) => OrganisationMapper.toOrganisationResponse(org));
  }

  @Put()
  @HttpCode(HttpStatus.OK)
  async addLogo(
    @Body() logo: UpdateOrganisationDto,
    @CurrentUser() currentUser: ReqUser,
  ): Promise<OrganisationResponseDto> {
    const org = await this.orgService.addLogo(
      OrganisationMapper.toUpdateOrganisation(currentUser.idUser, logo),
      currentUser.organisationId,
    );
    return OrganisationMapper.toOrganisationResponse(org);
  }

  @HttpCode(HttpStatus.OK)
  @Get(':organisationId')
  async getOrganusation(
    @Param('organisationId') organisationId: string,
  ): Promise<OrganisationResponseDto> {
    const org = await this.orgService.getOrganisation(organisationId);
    return OrganisationMapper.toOrganisationResponse(org);
  }

  @AllowWithoutOrganisationIdHeaderRequest()
  @AllowUnauthorizedRequest()
  @Public()
  @HttpCode(HttpStatus.OK)
  @Post('/chirpstack')
  async creatChirpstackOrganisation(
    @Body() dto: createChirpStackOrgDTO,
  ): Promise<OrganisationResponseDto> {
    return this.orgService.createChirpStackOrg(dto);
  }
}
