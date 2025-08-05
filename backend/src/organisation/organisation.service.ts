import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { OrganisationRepo } from '@organisation/repo/organisatiom.repo';
import { OrganisationEntity } from '@user/entity/user.entity';
import { UserRepo } from '@user/repo/user.repo';
import { UpdateOrganisationEntity } from '@organisation/entity/organisation.entity';
import { ConfigurationService } from '@shared/configuration/configuration.service';
import { S3Service } from '@shared/aws/s3.service';
import { v4 as uuidv4 } from 'uuid';
import axios from 'axios';
import { ChirpStackService } from '@shared/chirp-stack/chirp.stack.client';
import { RequestContext } from '@shared/context/context.request';
import { OrganisationMapper } from './mapper/organisation.mapper';
import { createChirpStackOrgDTO } from './dto/organisation.dto';

@Injectable()
export class OrganisationService {
  constructor(
    private readonly orgRepo: OrganisationRepo,
    @Inject(forwardRef(() => UserRepo))
    private userRepo: UserRepo,
    private configurationService: ConfigurationService,
    private s3Service: S3Service,
    private chirStack: ChirpStackService,
    private requestContext: RequestContext,
  ) {}

  async createChirpStackOrg(dto: createChirpStackOrgDTO) {
    const org = await this.orgRepo.getOrganisation(dto.orgId);
    const id = await this.chirStack.createOrgWithProfiles(org, dto.gatewayId);
    return this.updateOrganisation(
      OrganisationMapper.toUpdateOrganisation(this.requestContext.getUserId(), {
        chirpStackId: id,
      }),
      org.organisationId,
    );
  }
  async getUserOrganisations(userId: string): Promise<OrganisationEntity[]> {
    const orgs: OrganisationEntity[] = [];
    const user = await this.userRepo.getUser(userId);
    for (const org of user.orgs) {
      const or = await this.orgRepo.getOrganisation(org.organisationId);
      orgs.push(or);
    }
    return orgs;
  }

  async updateOrganisation(
    org: UpdateOrganisationEntity,
    orgId: string,
  ): Promise<OrganisationEntity> {
    return this.orgRepo.updateOrganisation(orgId, org);
  }

  async addLogo(
    org: UpdateOrganisationEntity,
    orgId: string,
  ): Promise<OrganisationEntity> {
    const imgName = uuidv4();
    const key = `uploads/organisations/${orgId}/${imgName}.png`;

    const url = await this.s3Service.getPresignedUploadUri(
      this.configurationService.s3().bucket,
      this.configurationService.s3().region,
      key,
    );

    await this.uploadImage(url, org.logo as string);
    org.logo = imgName + '.png';

    return this.orgRepo.updateOrganisation(orgId, org);
  }

  async uploadImage(url: string, base64: string): Promise<void> {
    const base64Data = base64.replace(/^data:image\/\w+;base64,/, '');
    const buffer = Buffer.from(base64Data, 'base64');

    await axios.put(url, buffer, {
      headers: {
        'Content-Type': 'image/*',
        'Content-Length': buffer.length,
      },
    });
  }

  async getOrganisation(organisationId: string): Promise<OrganisationEntity> {
    const or = await this.orgRepo.getOrganisation(organisationId);
    const key = `uploads/organisations/${organisationId}/${or.logo}`;
    const url = await this.s3Service.getPresignedDowanloadUri(
      this.configurationService.s3().bucket,
      this.configurationService.s3().region,
      key,
    );
    or.logo = url;
    return or;
  }
}
