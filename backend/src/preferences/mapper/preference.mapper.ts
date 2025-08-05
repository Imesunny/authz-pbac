import { PreferenceEntity } from '../entity/preference.entity';
import { PreferenceResponseDto } from '../dto/preferences.dto';

export class PreferenceMapper {
  static toPreferenceResponse(entity: PreferenceEntity): PreferenceResponseDto {
    return {
      id: entity._id?.toString() || entity.id?.toString(),
      parameterName: entity.parameterName,
      parameterId: entity.parameterId,
      defaultUnit: entity.defaultUnit,
      userPreferredUnit: entity.userPreferredUnit,
      organisationId: entity.organisationId,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    };
  }

  static toPreferenceUnitMap(
    entities: PreferenceEntity[],
  ): Record<string, string> {
    return entities.reduce((map, entity) => {
      map[entity.parameterId] = entity.userPreferredUnit;
      return map;
    }, {} as Record<string, string>);
  }
}
