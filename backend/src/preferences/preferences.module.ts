import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PreferencesController } from './preferences.controller';
import { PreferencesService } from './preferences.service';
import { PreferenceRepo } from './repo/preference.repo';
import { UnitConversionController } from './unit-conversion/unit-conversion.controller';
import { UnitConversionService } from './unit-conversion/unit-conversion.service';
import { UnitConversionRepo } from './unit-conversion/repo/unit-conversion.repo';
import { UnitConversionSchema } from './unit-conversion/entity/unit-conversion.entity';
import { PreferenceSchema } from './entity/preference.entity';
import { DefaultUnitSchema } from './default-unit/entity/default-unit.entity';
import { DefaultUnitController } from './default-unit/default-unit.controller';
import { DefaultUnitService } from './default-unit/default-unit.service';
import { DefaultUnitRepo } from './default-unit/repo/default-unit.repo';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: 'Preference', schema: PreferenceSchema },
      { name: 'UnitConversion', schema: UnitConversionSchema },
      { name: 'DefaultUnit', schema: DefaultUnitSchema },
    ]),
  ],
  controllers: [
    DefaultUnitController,
    UnitConversionController,
    PreferencesController,
  ],
  providers: [
    PreferencesService,
    PreferenceRepo,
    UnitConversionService,
    UnitConversionRepo,
    DefaultUnitService,
    DefaultUnitRepo,
  ],
  exports: [PreferencesService, UnitConversionService, DefaultUnitService],
})
export class PreferencesModule {}
