import { GerminationMethod } from '@crop/dto/create.crop.dto';

export class CropResponseDto {
  cropId: string;
  variety: string;
  scientificName: string;
  germinationMethods: GerminationMethod[];
  createdBy: string;
  updatedBy: string;
  createdDate: Date;
  updatedDate: Date;
}
