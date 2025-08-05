import { Module } from '@nestjs/common';
import { CropController } from '@crop/crop.controller';
import { CropService } from '@crop/crop.service';

@Module({
  controllers: [CropController],
  providers: [CropService],
  exports: [CropService],
})
export class CropModule {}
