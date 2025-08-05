import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import {
  TaskEntity,
  CreateTaskEntity,
  UpdateTaskEntity,
} from '@tasks/entity/task.entity';
import { TaskRepo } from '@tasks/repo/task.repo';
import { WhatsAppService } from '@channel/whatsapp/whats-app.service';
import { InventoryService } from '@inventory/inventory.service';
import { SnsService } from '@shared/aws/sns.service';
import { UserService } from '@user/user.service';
import { WhatsAppClient } from '@external/whats-app/whats.app.client';
import { RequestContext } from '@shared/context/context.request';
import { AnalyticsGraphDto } from '@analytics/dto/analytics.dto';
import { QueryBuilder } from '@database/prisma.query';
import { NotFoundHTTPException } from '@error/error';
import { TaskMapper } from './mapper/task.mapper';
import { InstanceService } from '@workflow/instance/instance.service';
import { LoggerService } from '@shared/logger/logger';
export interface ITaskService {
  addTask(task: CreateTaskEntity): Promise<TaskEntity>;
  getAllTask(
    id: string,
    skip: number,
    take: number,
    status?: string,
  ): Promise<{ total: number; tasks: TaskEntity[] }>;
  updateTaskStatus(taskId: string, task: UpdateTaskEntity): Promise<TaskEntity>;
  updateTask(taskId: string, task: UpdateTaskEntity): Promise<TaskEntity>;
  deleteTask(id: string): Promise<void>;
  getTaskCount(id: string): Promise<{ taskCount: number }>;
  getTaskUsersName(tasks: TaskEntity[]): Promise<Map<string, string>>;
  scheduleTaskNotification(): Promise<void>; // Consider returning a success message or error object
}
@Injectable()
export class TaskService implements ITaskService {
  prisma: any;
  private readonly logger = new LoggerService(TaskService.name);
  constructor(
    private taskRepo: TaskRepo,
    private readonly whatsAppService: WhatsAppService,
    private readonly inventoryService: InventoryService,
    private readonly snsService: SnsService,
    private readonly userService: UserService,
    private readonly whatsAppClient: WhatsAppClient,
    private context: RequestContext,
    private queryBuild: QueryBuilder,
    private readonly instanceService: InstanceService,
  ) {}

  async addTask(task: CreateTaskEntity): Promise<TaskEntity> {
    if (task.workFlowId) {
      const workFlow = await this.instanceService.getOneWorkflowInstance(
        task.workFlowId,
      );
      if (!workFlow) {
        throw NotFoundHTTPException(
          'workflow not found with id: ' + task.workFlowId,
        );
      }
    }

    if (task && task?.inventoryId && task?.qty) {
      await this.inventoryService.updateInventoryQuantity(
        task.inventoryId,
        task.qty,
        task.createdBy,
      );
    }

    const taskEntity: TaskEntity = await this.taskRepo.createTask(task);
    const sms = await this.whatsAppService.sendWhataAppMessage(
      taskEntity,
      this.context.getOrganisationId(),
    );

    if (sms) {
      const phone = sms.recipient;
      const msg = `A new task has been assigned to you,
       Task Name : ${sms.taskName}, 
       Category : ${sms.category},
       Servity : ${sms.severity},
       Farm name : ${sms.farmName},
       Created by : ${sms.createdBy},
       Task date : ${sms.dueDate},
       Description : ${sms.description}
       `;

      this.logger.Log('phone msg', phone);
      // await this.snsService.sendSMS(phone, msg);
    }
    return taskEntity;
  }

  async getAllTask(
    id: string,
    skip: number,
    take: number,
    status?: string,
  ): Promise<{ total: number; tasks: TaskEntity[] }> {
    return this.taskRepo.getAllTask(id, skip, take, status);
  }

  // async updateTask(
  //   id: string,
  //   Task: UpdateTaskEntity,
  // ): Promise<TaskEntity> {
  //   return this.TaskRepo.updateTask(id, Task);
  // }
  async updateTaskStatus(
    taskId: string,
    task: UpdateTaskEntity,
  ): Promise<TaskEntity> {
    const result = await this.taskRepo.updateTask(taskId, task);
    const createdFor = await this.userService.getUser(
      result.createdFor,
      this.context.getOrganisationId(),
    );
    try {
      await this.whatsAppService.sendMessageToNumber(
        createdFor.phone.split('+')[1],
        TaskMapper.toUpdateTaskWhatsAppMsg(
          result,
          createdFor.firstName + ' ' + createdFor.lastName,
        ),
      );
    } catch (e) {
      this.logger.Log('error in sending message to number', e);
    }

    return result;
  }

  async updateTask(
    taskId: string,
    task: UpdateTaskEntity,
  ): Promise<TaskEntity> {
    const taskEntity = await this.taskRepo.findOne(
      this.queryBuild.FindOneBuilder().Where({ id: taskId }),
    );

    if (!taskEntity) {
      throw NotFoundHTTPException('task not found with id: ' + taskId);
    }

    const result = await this.taskRepo.updateTask(taskId, task);
    if (result) {
      this.whatsAppService.sendWhataAppMessage(
        result,
        this.context.getOrganisationId(),
        true,
      );
    }

    return result;
  }

  async deleteTask(id: string): Promise<void> {
    await this.taskRepo.deleteTask(id);
  }

  async getTaskCount(id: string): Promise<{ taskCount: number }> {
    return this.taskRepo.getTaskCount(id);
  }

  async getAllTaskDataForGraph(farmId: string): Promise<AnalyticsGraphDto> {
    return await this.taskRepo.getAllTaskDataForGraph(farmId);
  }

  async getTaskUsersName(tasks: TaskEntity[]): Promise<Map<string, string>> {
    const users = new Map<string, string>();
    await Promise.all(
      tasks.map(async (tk) => {
        if (!users.has(tk.createdBy)) {
          const name = await this.userService.getUserName(tk.createdBy);
          users.set(tk.createdBy, name);
        }
        if (!users.has(tk.updatedBy)) {
          const name = await this.userService.getUserName(tk.updatedBy);
          users.set(tk.updatedBy, name);
        }
        if (!users.has(tk.createdFor)) {
          const name = await this.userService.getUserName(tk.createdFor);
          users.set(tk.createdFor, name);
        }
        if (tk.tasksHistory && tk.tasksHistory.length) {
          await Promise.all(
            tk.tasksHistory.map(async (th) => {
              if (!users.has(th.createdBy)) {
                const name = await this.userService.getUserName(th.createdBy);
                users.set(th.createdBy, name);
              }
              if (!users.has(th.updatedBy)) {
                const name = await this.userService.getUserName(th.updatedBy);
                users.set(th.updatedBy, name);
              }
            }),
          );
        }
      }),
    );

    return users;
  }

  async getTaskByWorkFlowId(workFlowId: string): Promise<TaskEntity[]> {
    return await this.taskRepo.getTaskByWorkFlowId(workFlowId);
  }

  @Cron(CronExpression.EVERY_12_HOURS)
  async scheduleTaskNotification() {
    const users = new Map<string, { name: string; phone: string }>();
    const tasks = await this.taskRepo.getOpenStatusTasks();
    tasks.map(async (tk) => {
      let user;
      if (users.has(tk.createdFor)) {
        user = users.get(tk.createdFor);
      } else {
        user = await this.userService.getUserNameAndPhone(tk.createdFor);
        users.set(tk.createdFor, user);
      }
      if (user && user.phone !== '' && user.name !== '') {
        const dataToSend = {
          name: user.name,
          phone: user.phone,
          taskName: tk.taskName,
          category: tk.category,
          description: tk?.description ? tk.description : ' ',
        };
        // this.whatsAppClient.sendTaskNotification(dataToSend);
        this.whatsAppService.sendMessageToNumber(
          user.phone.split('+')[1],
          TaskMapper.toTaskReminderWhatsAppMsg(user, tk),
        );

        const phone = dataToSend.phone;
        const msg = `Hi ${dataToSend.name}, a task with the following details has been created for you but you have not taken any action please do needful ASAP
       Task Name : ${dataToSend.taskName}, 
       Category : ${dataToSend.category},
       Description : ${dataToSend.description}
       `;

        this.logger.Log('phone msg', phone);
        // this.snsService.sendSMS(phone, msg);
      }
    });
  }
}
