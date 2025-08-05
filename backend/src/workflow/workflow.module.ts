import { Module, forwardRef } from '@nestjs/common';
import { WorkflowController } from '@workflow/workflow.controller';
import { WorkflowService } from '@workflow/workflow.service';
import { WorkflowRepo } from '@workflow/repo/workflow.repo';
import { InstanceController } from '@workflow/instance/instance.controller';
import { HttpModule } from '@nestjs/axios';
import { AlertModule } from 'rule/alert-config.module';
import { InstanceService } from './instance/instance.service';
import { InstanceRepo } from './repo/instance.repo';
import { FarmModule } from '@farm/farm.module';
import { InventoryModule } from '@inventory/inventory.module';
import { TasksModule } from '@tasks/tasks.module';
import { MongooseModule } from '@nestjs/mongoose';
import { StageSchema } from './schema/stage.schema';
import { StageController } from './stage/stage.controller';
import { StageService } from './stage/stage.service';
import { StageRepository } from './repo/stage.repository';
@Module({
  imports: [
    HttpModule,
    forwardRef(() => FarmModule),
    forwardRef(() => AlertModule),
    forwardRef(() => InventoryModule),
    TasksModule,
    MongooseModule.forFeature([{ name: 'Step', schema: StageSchema }]),
  ],
  controllers: [StageController, WorkflowController, InstanceController],
  providers: [
    WorkflowService,
    WorkflowRepo,
    InstanceService,
    InstanceRepo,
    StageService,
    StageRepository,
  ],
  exports: [
    WorkflowService,
    WorkflowRepo,
    InstanceService,
    InstanceRepo,
    StageService,
  ],
})
export class WorkflowModule {}
