import { Injectable } from '@nestjs/common';
import { PrismaService } from '@database/prisma.service';
import { PrismaRepository } from '@database/prisma.repository';
import {
  UserEntity,
  OrganisationEntity,
  CreateOrganisationEntity,
  UpdateUserEntity,
} from '@user/entity/user.entity';
import { PrismaQueryExecute } from '@shared/database/prisma.query.execute';
import { QueryBuilder } from '@shared/database/prisma.query';
import { BaseRepository } from '@shared/repo/base.repo';
import { UserRole } from '@user/dto/create.user.dto';

@Injectable()
export class UserRepo extends BaseRepository<UserEntity> {
  constructor(
    private prisma: PrismaService,
    private prismaRepo: PrismaRepository,
    public prismaQuery: PrismaQueryExecute,
    private queryBuild: QueryBuilder,
  ) {
    super(prismaQuery, prisma.user);
  }

  async createUser(user: UserEntity): Promise<UserEntity> {
    return this.prismaRepo.insertOne(this.prisma.user, user);
  }

  async getOwner(orgID: string): Promise<UserEntity> {
    return this.findOne(
      this.queryBuild
        .FindOneBuilder()
        .Where({
          orgs: {
            some: {
              organisationId: orgID, // Replace with the actual organisationId you're searching for
              assingedRoles: {
                has: UserRole.OWNER,
              },
            },
          },
        })
        .WithTenant(false),
    );
  }
  async makePrevoiusOwnerToAdmin(orgID: string): Promise<void> {
    const owner = await this.getOwner(orgID);
    if (!owner) return;
    const currentOrg = owner.orgs.find((org) => org.organisationId === orgID);
    const currentOrgRoles = currentOrg?.assingedRoles || [];
    const index =
      currentOrgRoles?.findIndex((role) => role === UserRole.OWNER) || 0;
    if (currentOrgRoles.includes(UserRole.ADMIN)) {
      currentOrgRoles.splice(index, 1);
    } else {
      currentOrgRoles[index] = UserRole.ADMIN;
    }
    delete owner.id;
    this.updateOne(
      this.queryBuild
        .UpdateOneBuilder()
        .Where({ userId: owner.userId })
        .Data(owner)
        .WithTenant(false),
    );
  }

  async createOrganisation(
    org: CreateOrganisationEntity,
  ): Promise<OrganisationEntity> {
    return this.prismaRepo.insertOne(this.prisma.organisation, org);
  }

  async getOrganisation(organisationId: string): Promise<OrganisationEntity> {
    return this.prismaRepo.findUnique(this.prisma.organisation, {
      organisationId,
    });
  }

  async getOrgationUsers(organisationId: string): Promise<UserEntity[]> {
    return this.prismaRepo.findMany(this.prisma.user, {
      orgs: { some: { organisationId } },
    });
  }

  async getUser(userId: string): Promise<UserEntity> {
    return this.prismaRepo.findUnique(this.prisma.user, { userId });
  }

  async deleteUser(userId: string): Promise<void> {
    this.prismaRepo.deleteOne(this.prisma.user, { userId });
  }

  async deleteManyUser(userId: string): Promise<void> {
    this.prismaRepo.deleteMany(this.prisma.user, {
      userId,
    });
  }

  async updateUser(
    userId: string,
    user: UpdateUserEntity,
  ): Promise<UserEntity> {
    return this.prismaRepo.update(this.prisma.user, { userId }, user);
  }
}
