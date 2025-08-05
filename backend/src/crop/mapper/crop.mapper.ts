import { CropResponseDto } from '@crop/dto/crop.response.dto';
import { CreateCropDto } from '@crop/dto/create.crop.dto';
import { CropEntity } from '@crop/entity/crop.entity';

export class CropMappers {
  static toCropResponseDto(cropEntity: CropEntity): CropResponseDto {
    const cropResponseDto = {
      cropId: cropEntity.id,
      name: cropEntity.scientificName,
      variety: cropEntity.variety,
      scientificName: cropEntity.scientificName,
      germinationMethods: cropEntity.germinationMethods,
      createdBy: cropEntity.createdBy,
      updatedBy: cropEntity.updatedBy,
      createdDate: cropEntity.createdDate,
      updatedDate: cropEntity.updatedDate,
    };
    return cropResponseDto;
  }

  static toCropEntity(createCropDto: CreateCropDto): CreateCropDto {
    const cropEntity = {
      ...createCropDto,
      createdBy: '',
      updatedBy: '',
      createdDate: new Date(),
      updatedDate: new Date(),
    };
    return cropEntity;
  }
}
