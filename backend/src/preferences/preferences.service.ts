import { Injectable } from '@nestjs/common';
import { PreferenceRepo } from './repo/preference.repo';
import {
  CreatePreferenceDto,
  UpdatePreferenceDto,
} from './dto/preferences.dto';
import { PreferenceMapper } from './mapper/preference.mapper';
import { PreferenceEntity } from './entity/preference.entity';

@Injectable()
export class PreferencesService {
  constructor(private readonly preferenceRepo: PreferenceRepo) {}

  async create(
    createPreferenceDto: CreatePreferenceDto,
  ): Promise<PreferenceEntity> {
    return this.preferenceRepo.create(createPreferenceDto);
  }

  async findAll(
    organisationId: string,
    isResponseInMap?: boolean,
  ): Promise<PreferenceEntity[] | Record<string, string>> {
    const preferences = await this.preferenceRepo.findAll(organisationId);
    if (isResponseInMap) {
      return PreferenceMapper.toPreferenceUnitMap(preferences);
    }
    return preferences;
  }

  async findOne(id: string): Promise<PreferenceEntity> {
    const preference = await this.preferenceRepo.findOnePreference(id);
    return preference;
  }

  async update(
    id: string,
    updatePreferenceDto: UpdatePreferenceDto,
  ): Promise<PreferenceEntity> {
    await this.findOne(id); // Verify existence
    return this.preferenceRepo.update(id, updatePreferenceDto);
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id); // Verify existence
    await this.preferenceRepo.delete(id);
  }

  async findByParameterId(
    parameterId: string,
    organisationId: string,
  ): Promise<PreferenceEntity | null> {
    return this.preferenceRepo.findOnePreference({
      parameterId,
      organisationId,
    });
  }
}
