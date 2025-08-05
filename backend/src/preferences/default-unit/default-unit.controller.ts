import {
  Controller,
  Get,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  BadRequestException,
} from '@nestjs/common';
import { DefaultUnitService } from './default-unit.service';
import {
  DefaultUnitResponseDto,
  CreateDefaultUnitDto,
} from './dto/default-unit.dto';
import { UnitConversionService } from '../unit-conversion/unit-conversion.service';

@Controller('default-units')
export class DefaultUnitController {
  constructor(
    private readonly defaultUnitService: DefaultUnitService,
    private readonly unitConversionService: UnitConversionService,
  ) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  async findAll(): Promise<
    (DefaultUnitResponseDto & { possibleConversions: string[] })[]
  > {
    const defaultUnits = await this.defaultUnitService.findAll();

    if (!Array.isArray(defaultUnits)) {
      return [];
    }

    const unitsWithConversions = await Promise.all(
      defaultUnits.map(async (unit) => {
        let searchUnit = unit.defaultUnit;
        if (unit.defaultUnit === 'Celcius') {
          searchUnit = '°C';
        } else if (unit.defaultUnit === 'Percentage') {
          searchUnit = '%';
        }

        const conversions = await this.unitConversionService.findAllByFromUnit(
          searchUnit,
        );
        return {
          parameterId: unit.parameterId,
          uiLabel: unit.uiLabel,
          defaultUnit: unit.defaultUnit,
          possibleConversions: conversions.map((conv) => conv.to),
        };
      }),
    );

    return unitsWithConversions;
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() createDtos: CreateDefaultUnitDto[],
  ): Promise<{ added: number; skipped: number }> {
    if (!Array.isArray(createDtos) || createDtos.length === 0) {
      throw new BadRequestException('Array of default units is required');
    }

    for (const dto of createDtos) {
      if (!dto.parameterId || dto.parameterId.trim() === '') {
        throw new BadRequestException('parameterId is required for all items');
      }
      if (!dto.uiLabel || dto.uiLabel.trim() === '') {
        throw new BadRequestException('uiLabel is required for all items');
      }
      if (!dto.defaultUnit || dto.defaultUnit.trim() === '') {
        throw new BadRequestException('defaultUnit is required for all items');
      }
    }

    let added = 0;
    let skipped = 0;

    for (const dto of createDtos) {
      const existing = await this.defaultUnitService.findByParameterId(
        dto.parameterId,
      );
      if (existing) {
        skipped++;
        continue;
      }

      await this.defaultUnitService.create(dto);
      added++;
    }

    return { added, skipped };
  }
}
