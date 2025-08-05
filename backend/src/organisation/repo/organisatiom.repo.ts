import { Injectable } from '@nestjs/common';

import { PrismaService } from '@database/prisma.service';
import { PrismaRepository } from '@database/prisma.repository';
import { OrganisationEntity } from '@user/entity/user.entity';
import { UpdateOrganisationEntity } from '@organisation/entity/organisation.entity';

@Injectable()
export class OrganisationRepo {
  constructor(
    private prisma: PrismaService,
    private prismaRepo: PrismaRepository,
  ) {}

  async getOrganisation(organisationId: string): Promise<OrganisationEntity> {
    return this.prismaRepo.findUnique(this.prisma.organisation, {
      organisationId,
    });
  }

  async updateOrganisation(
    organisationId: string,
    org: UpdateOrganisationEntity,
  ): Promise<OrganisationEntity> {
    return this.prismaRepo.update(
      this.prisma.organisation,
      { where: { organisationId } },
      org,
    );
  }

  async getOrganisations(): Promise<OrganisationEntity[]> {
    return this.prismaRepo.findMany(this.prisma.organisation);
  }
}
