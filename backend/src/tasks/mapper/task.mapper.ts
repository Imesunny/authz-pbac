import {
  CreateTaskDto,
  CreateTaskHistory,
  UpdateTaskDto,
} from '@tasks/dto/task.dto';

import {
  SendMessageToNumberDTO,
  TaskMsgDto,
} from '@channel/whatsapp/dto/whats-app.dto';
import { Injectable } from '@nestjs/common';
import { RequestContext } from '@shared/context/context.request';
import { generateUniqueId } from '@shared/utils/utils';
import {
  CreateTaskEntity,
  TaskEntity,
  TasksHistoryEntity,
  UpdateTaskEntity,
} from '@tasks/entity/task.entity';
import { severityToLabel } from '@tasks/utils/utils';
import { convert } from 'html-to-text';

@Injectable()
export class TaskMapper {
  constructor(private readonly context: RequestContext) {}

  static toUpdateTaskStatusEntity(
    status: string,
    customerId: string,
  ): UpdateTaskEntity {
    return {
      status,
      updatedBy: customerId,
      updatedDate: new Date(),
    };
  }

  static toUpdateTaskEntity(
    task: UpdateTaskDto,
    userId: string,
  ): UpdateTaskEntity {
    return {
      ...task,
      updatedBy: userId,
      updatedDate: new Date(),
    };
  }

  static toTaskResponse(task: TaskEntity, users: Map<string, string>) {
    return {
      taskId: task.id,
      farmId: task.farmId,
      polyhouseId: task.polyhouseId,
      nurseryId: task.nurseryId,
      zoneId: task.zoneId,
      workFlowId: task.workFlowId,
      severity: task.severity,
      taskName: task.taskName,
      category: task.category,
      dueDate: task.dueDate,
      inventoryCost: task.inventoryCost,
      startTime: task.startTime,
      endTime: task.endTime,
      description: task.description,
      itemName: task.itemName,
      qty: task.qty,
      status: task.status,
      createdBy: task.createdBy,
      createdFor: task.createdFor,
      updatedBy: task.updatedBy,
      createdByName: users.get(task.createdBy) as string,
      updatedByName: users.get(task.updatedBy) as string,
      createdForName: users.get(task.createdFor) as string,
      organisationId: task.organisationId,
      createdDate: task.createdDate,
      updatedDate: task.updatedDate,
      isWhatsAppMsgSent: task?.isWhatsAppMsgSent,
      tasksHistory: task.tasksHistory.map((th) => {
        return {
          ...th,
          createdByName: users.get(th.createdBy) as string,
          updatedByName: users.get(th.updatedBy) as string,
        };
      }),
    };
  }

  static toTaskHistoryEntity(
    taskHistory: CreateTaskHistory,
    taskId: string,
    customerId: string,
  ) {
    return {
      tasksHistoryId: generateUniqueId('th'),
      comment: taskHistory.comment,
      taskId,
      userId: customerId,
      createdBy: customerId,
      createdDate: new Date(),
      updatedBy: customerId,
      updatedDate: new Date(),
    };
  }

  static toTaskHistoryResponseDto(
    taskHistory: TasksHistoryEntity,
    name: string,
  ) {
    return {
      ...taskHistory,
      createdByName: name,
      updatedByName: name,
    };
  }

  toCreateTask(task: CreateTaskDto): CreateTaskEntity {
    return {
      ...task,
      startTime: new Date(),
      organisationId: this.context.getOrganisationId(),
      createdBy: this.context.getUserId(),
      createdDate: new Date(),
      updatedBy: this.context.getUserId(),
      updatedDate: new Date(),
    };
  }

  static toUpdateTaskWhatsAppMsg(
    task: TaskEntity,
    name: string,
  ): SendMessageToNumberDTO {
    return {
      template_name: 'task_status_update_notification',
      broadcast_name: 'task_status_update_notification',
      parameters: [
        {
          name: 'userName',
          value: name,
        },
        {
          name: 'taskName',
          value: task.taskName,
        },
        {
          name: 'status',
          value: task.status,
        },
      ],
    };
  }

  static toTaskReminderWhatsAppMsg(
    user: {
      name: string;
      phone: string;
    },
    task: TaskEntity,
  ): SendMessageToNumberDTO {
    const descriptionText = convert(task.description);
    return {
      template_name: 'task_reminder_notification',
      broadcast_name: 'task_reminder_notification',
      parameters: [
        {
          name: 'userName',
          value: user.name,
        },
        {
          name: 'taskName',
          value: task.taskName,
        },
        {
          name: 'category',
          value: task.category,
        },
        {
          name: 'description',
          value: descriptionText || 'No description',
        },
      ],
    };
  }
  static toCreateOrUpdateTaskWhatsAppMessage(
    task: TaskMsgDto,
    update?: boolean,
  ): SendMessageToNumberDTO {
    const descriptionText = convert(task.description);
    return {
      template_name: update ? 'task_update_notifications' : 'task_create',
      broadcast_name: update ? 'task_update_notifications' : 'task_create',
      parameters: [
        {
          name: 'taskName',
          value: task.taskName,
        },
        {
          name: 'category',
          value: task.category,
        },
        {
          name: 'severity',
          value: severityToLabel[task.severity],
        },
        {
          name: 'farm',
          value: task.farmName,
        },
        {
          name: 'createdBy',
          value: task.createdBy,
        },
        {
          name: 'taskArea',
          value: task.taskArea || 'No task area',
        },
        {
          name: 'dueDate',
          value: task.dueDate,
        },
        {
          name: 'description',
          value: descriptionText || 'No description',
        },
      ],
    };
  }
}
