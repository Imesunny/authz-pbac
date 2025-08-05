import { Module, forwardRef } from '@nestjs/common';
import { TaskController } from '@tasks/tasks.controller';
import { TaskService } from '@tasks/tasks.service';
import { TaskRepo } from '@tasks/repo/task.repo';
import { TaskHistoryController } from '@tasks/task-history/task-history.controller';
import { TaskHistoryService } from '@tasks/task-history/task-history.service';
import { TaskHistoryRepo } from '@tasks/repo/task-history.repo';
import { WhatsAppModule } from '@channel/whatsapp/whats-app.module';
import { UsersModule } from '@user/user.module';
import { HttpModule } from '@nestjs/axios';
import { AlertModule } from 'rule/alert-config.module';
import { InventoryModule } from '@inventory/inventory.module';
import { WorkflowModule } from '@workflow/workflow.module';
import { TaskMapper } from './mapper/task.mapper';

@Module({
  controllers: [TaskController, TaskHistoryController],
  providers: [
    TaskService,
    TaskRepo,
    TaskHistoryService,
    TaskHistoryRepo,
    TaskMapper,
  ],
  imports: [
    forwardRef(() => WhatsAppModule),
    forwardRef(() => UsersModule),
    HttpModule,
    forwardRef(() => AlertModule),
    forwardRef(() => InventoryModule),
    forwardRef(() => WorkflowModule),
  ],
  exports: [
    TaskService,
    TaskRepo,
    TaskHistoryService,
    TaskHistoryRepo,
    TaskMapper,
  ],
})
export class TasksModule {}
