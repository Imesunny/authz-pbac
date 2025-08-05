import {
  Body,
  Controller,
  Get,
  Post,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { Trace } from 'trace-nestjs';
import { CropService } from '@crop/crop.service';
import { CreateCropDto } from '@crop/dto/create.crop.dto';
import { CropResponseDto } from '@crop/dto/crop.response.dto';
import { CropEntity } from '@crop/entity/crop.entity';
import { CropMappers } from '@crop/mapper/crop.mapper';

@Controller('crops')
export class CropController {
  constructor(private readonly cropService: CropService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  async getAllCrops(): Promise<CropResponseDto[]> {
    const cropEntities = await this.cropService.findAll();
    return cropEntities.map((cropEntity: CropEntity) =>
      CropMappers.toCropResponseDto(cropEntity),
    );
  }

  @Post()
  @Trace()
  @HttpCode(HttpStatus.CREATED)
  async addCrop(@Body() crop: CreateCropDto): Promise<CropResponseDto> {
    const cropEntity: CropEntity = await this.cropService.create(
      CropMappers.toCropEntity(crop),
    );

    return CropMappers.toCropResponseDto(cropEntity);
  }
}
