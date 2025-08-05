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
  Query,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { UnitConversionService } from './unit-conversion.service';
import {
  CreateUnitConversionDto,
  UpdateUnitConversionDto,
  UnitConversionResponseDto,
  BulkCreateUnitConversionDto,
} from './dto/unit-conversion.dto';

@Controller('units')
export class UnitConversionController {
  constructor(private readonly unitConversionService: UnitConversionService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() createDto: CreateUnitConversionDto,
  ): Promise<UnitConversionResponseDto> {
    if (!createDto.from || createDto.from.trim() === '') {
      throw new BadRequestException('from unit is required');
    }
    if (!createDto.to || createDto.to.trim() === '') {
      throw new BadRequestException('to unit is required');
    }
    if (!createDto.formula || createDto.formula.trim() === '') {
      throw new BadRequestException('formula is required');
    }

    const conversion = await this.unitConversionService.create({
      ...createDto,
    });
    return conversion;
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  async findAll(): Promise<UnitConversionResponseDto[]> {
    return this.unitConversionService.findAll();
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async findOne(
    @Param('id') id: string,
  ): Promise<UnitConversionResponseDto | null> {
    if (!id || id.trim() === '') {
      throw new BadRequestException('id is required');
    }

    const conversion = await this.unitConversionService.findOne(id);
    if (!conversion) {
      throw new NotFoundException(`Unit conversion not found with id: ${id}`);
    }

    return conversion;
  }

  @Put(':id')
  @HttpCode(HttpStatus.OK)
  async update(
    @Param('id') id: string,
    @Body() updateDto: UpdateUnitConversionDto,
  ): Promise<UnitConversionResponseDto | null> {
    if (!id || id.trim() === '') {
      throw new BadRequestException('id is required');
    }

    const existing = await this.unitConversionService.findOne(id);
    if (!existing) {
      throw new NotFoundException(`Unit conversion not found with id: ${id}`);
    }

    const conversion = await this.unitConversionService.update(id, updateDto);
    return conversion;
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string): Promise<void> {
    if (!id || id.trim() === '') {
      throw new BadRequestException('id is required');
    }

    const existing = await this.unitConversionService.findOne(id);
    if (!existing) {
      throw new NotFoundException(`Unit conversion not found with id: ${id}`);
    }

    await this.unitConversionService.remove(id);
  }

  @Get(':id/convert')
  @HttpCode(HttpStatus.OK)
  async convert(
    @Param('id') id: string,
    @Query('value') value: number,
  ): Promise<{ result: number }> {
    if (!id || id.trim() === '') {
      throw new BadRequestException('id is required');
    }
    if (value === undefined || value === null || isNaN(value)) {
      throw new BadRequestException('valid numeric value is required');
    }

    const conversion = await this.unitConversionService.findOne(id);
    if (!conversion) {
      throw new NotFoundException(`Unit conversion not found with id: ${id}`);
    }

    const result = await this.unitConversionService.convert(id, value);
    return { result };
  }

  @Post('bulk')
  @HttpCode(HttpStatus.CREATED)
  async createBulk(
    @Body() bulkDto: BulkCreateUnitConversionDto,
  ): Promise<{ added: number; skipped: number }> {
    if (
      !bulkDto.conversions ||
      !Array.isArray(bulkDto.conversions) ||
      bulkDto.conversions.length === 0
    ) {
      throw new BadRequestException('Array of conversions is required');
    }

    for (const conversion of bulkDto.conversions) {
      if (!conversion.from || conversion.from.trim() === '') {
        throw new BadRequestException(
          'from unit is required for all conversions',
        );
      }
      if (!conversion.to || conversion.to.trim() === '') {
        throw new BadRequestException(
          'to unit is required for all conversions',
        );
      }
      if (!conversion.formula || conversion.formula.trim() === '') {
        throw new BadRequestException(
          'formula is required for all conversions',
        );
      }
    }

    let added = 0;
    let skipped = 0;

    for (const conversion of bulkDto.conversions) {
      const existing = await this.unitConversionService.findByFromTo(
        conversion.from,
        conversion.to,
      );

      if (!existing) {
        await this.unitConversionService.create(conversion);
        added++;
      } else {
        skipped++;
      }
    }

    return { added, skipped };
  }
}
