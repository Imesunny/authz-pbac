import {
  Controller,
  Get,
  Post,
  Body,
  Put,
  Param,
  Delete,
  HttpCode,
  HttpStatus,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { PreferencesService } from './preferences.service';
import {
  CreatePreferenceDto,
  UpdatePreferenceDto,
  PreferenceResponseDto,
} from './dto/preferences.dto';
import { PreferenceMapper } from './mapper/preference.mapper';
import { CurrentUser } from '@shared/userContext/user.decorator';
import { ReqUser } from '@auth/dto/login.auth.dto';
import { UnitConversionService } from './unit-conversion/unit-conversion.service';
import { UnitConversionResponseDto } from './unit-conversion/dto/unit-conversion.dto';

@Controller('preferences')
export class PreferencesController {
  constructor(
    private readonly preferencesService: PreferencesService,
    private readonly unitConversionService: UnitConversionService,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() createPreferenceDto: CreatePreferenceDto,
    @CurrentUser() currentUser: ReqUser,
  ): Promise<PreferenceResponseDto> {
    if (!createPreferenceDto.parameterId) {
      throw new BadRequestException('parameterId is required');
    }

    const preference = await this.preferencesService.create({
      ...createPreferenceDto,
      organisationId: currentUser.organisationId,
    });
    return PreferenceMapper.toPreferenceResponse(preference);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  async findAll(
    @CurrentUser() currentUser: ReqUser,
  ): Promise<(PreferenceResponseDto & { possibleConversions: string[] })[]> {
    if (!currentUser.organisationId) {
      throw new BadRequestException('organisationId is required');
    }

    const preferences = await this.preferencesService.findAll(
      currentUser.organisationId,
    );

    if (!Array.isArray(preferences)) {
      return [];
    }

    // Add possible conversions to each preference
    const preferencesWithConversions = await Promise.all(
      preferences.map(async (preference) => {
        // Handle special unit cases similar to default-unit.controller
        let searchUnit = preference.defaultUnit;
        if (preference.defaultUnit === 'Celcius') {
          searchUnit = '°C';
        } else if (preference.defaultUnit === 'Percentage') {
          searchUnit = '%';
        }

        const conversions = await this.unitConversionService.findAllByFromUnit(
          searchUnit,
        );

        const preferenceDto = PreferenceMapper.toPreferenceResponse(preference);

        return {
          ...preferenceDto,
          possibleConversions: conversions.map((conv) => conv.to),
        };
      }),
    );

    return preferencesWithConversions;
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async findOne(@Param('id') id: string): Promise<PreferenceResponseDto> {
    if (!id || id.trim() === '') {
      throw new BadRequestException('id is required');
    }

    const preference = await this.preferencesService.findOne(id);
    if (!preference) {
      throw new NotFoundException(`Preference not found with id: ${id}`);
    }

    return PreferenceMapper.toPreferenceResponse(preference);
  }

  @Put(':id')
  @HttpCode(HttpStatus.OK)
  async update(
    @Param('id') id: string,
    @Body() updatePreferenceDto: UpdatePreferenceDto,
  ): Promise<PreferenceResponseDto> {
    if (!id || id.trim() === '') {
      throw new BadRequestException('id is required');
    }

    const preference = await this.preferencesService.update(
      id,
      updatePreferenceDto,
    );

    if (!preference) {
      throw new NotFoundException(`Preference not found with id: ${id}`);
    }

    return PreferenceMapper.toPreferenceResponse(preference);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string): Promise<void> {
    if (!id || id.trim() === '') {
      throw new BadRequestException('id is required');
    }

    const preference = await this.preferencesService.findOne(id);
    if (!preference) {
      throw new NotFoundException(`Preference not found with id: ${id}`);
    }

    await this.preferencesService.remove(id);
  }

  @Get('parameter/:parameterId/conversion')
  @HttpCode(HttpStatus.OK)
  async getConversionByParameter(
    @Param('parameterId') parameterId: string,
    @CurrentUser() currentUser: ReqUser,
  ): Promise<{
    defaultUnit: string;
    userPreferredUnit: string;
    conversion: UnitConversionResponseDto | null;
  }> {
    if (!parameterId || parameterId.trim() === '') {
      throw new BadRequestException('parameterId is required');
    }

    if (!currentUser.organisationId) {
      throw new BadRequestException('organisationId is required');
    }

    const preference = await this.preferencesService.findByParameterId(
      parameterId,
      currentUser.organisationId,
    );

    if (!preference) {
      return {
        defaultUnit: '',
        userPreferredUnit: '',
        conversion: null,
      };
    }

    const conversion = await this.unitConversionService.findByFromTo(
      preference.defaultUnit,
      preference.userPreferredUnit,
    );

    return {
      defaultUnit: preference.defaultUnit,
      userPreferredUnit: preference.userPreferredUnit,
      conversion,
    };
  }
}
