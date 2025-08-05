import { OrganisationEntity } from '@user/entity/user.entity';
import {
  OrganisationResponseDto,
  UpdateOrganisationDto,
} from '@organisation/dto/organisation.dto';

export class OrganisationMapper {
  static toOrganisationResponse(
    org: OrganisationEntity,
  ): OrganisationResponseDto {
    return {
      ...org,
    };
  }

  static toUpdateOrganisation(userId: string, dto: UpdateOrganisationDto) {
    const updateOrganisationEntity = new OrganisationEntity();
    updateOrganisationEntity.updatedBy = userId;
    updateOrganisationEntity.updatedDate = new Date();
    dto.logo && (updateOrganisationEntity.logo = dto.logo);
    dto.chirpStackId &&
      (updateOrganisationEntity.chirpStackId = dto.chirpStackId);
    return updateOrganisationEntity;
  }
}
