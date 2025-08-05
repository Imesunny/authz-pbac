import { GerminationMethod } from '@crop/dto/create.crop.dto';

export class CropEntity {
  id: string;

  variety: string;

  scientificName: string;

  germinationMethods: GerminationMethod[];

  createdBy: string;

  updatedBy: string;

  createdDate: Date;

  updatedDate: Date;
}
