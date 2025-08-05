import { TaskMsgDto } from '@channel/whatsapp/dto/whats-app.dto';
import { TaskEntity } from '@tasks/entity/task.entity';
import * as moment from 'moment';
import { whatsAppMessageEntity } from '@channel/whatsapp/entity/whtas-app-messege.entity';
import { generateUniqueId } from '@shared/utils/utils';

export class WhatsAppMapper {
  static toTaskMsg(
    task: TaskEntity,
    farmName: string,
    createdFor: string,
    createdBy: string,
  ): TaskMsgDto {
    return {
      recipient: createdFor.split('').slice(1).join(''),
      taskName: task.taskName,
      category: task.category,
      severity: task.severity,
      dueDate: moment(task.dueDate).format('DD/MM/YYYY'),
      description: task?.description ? task.description : task.taskName,
      createdBy: createdBy,
      farmName,
    };
  }

  static toTaskHistory(data: whatsAppMessageEntity, comment: string) {
    return {
      tasksHistoryId: generateUniqueId('th'),
      comment: comment,
      taskId: data.taskId,
      userId: data.userId,
      createdBy: data.userId,
      createdDate: new Date(),
      updatedBy: data.userId,
      updatedDate: new Date(),
    };
  }

  static toTemplatedMessageInput(data: TaskMsgDto) {
    return JSON.stringify({
      messaging_product: 'whatsapp',
      to: data.recipient,
      type: 'template',
      template: {
        name: 'task_creation_testing',
        language: {
          code: 'en',
        },
        components: [
          {
            type: 'body',
            parameters: [
              {
                type: 'text',
                text: data.taskName,
              },
              {
                type: 'text',
                text: data.category,
              },
              {
                type: 'text',
                text: data.severity,
              },
              {
                type: 'text',
                text: data.createdBy,
              },
              {
                type: 'text',
                text: data.farmName,
              },
              {
                type: 'text',
                text: 'yet to be added',
              },
              {
                type: 'date_time',
                date_time: {
                  fallback_value: data.dueDate,
                },
              },
              {
                type: 'text',
                text: data.description,
              },
            ],
          },
        ],
      },
    });
  }
}
