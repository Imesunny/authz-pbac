import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { TaskHistoryRepo } from '@tasks/repo/task-history.repo';
import { TasksHistoryEntity } from '@tasks/entity/task.entity';
import { S3Service } from '@shared/aws/s3.service';
import { TASK_COMMENT_IMAGE } from '@shared/utils/constants';
import { checkTaskStatus } from '@shared/utils/utils';
import { ConfigurationService } from '@shared/configuration/configuration.service';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class TaskHistoryService {
  constructor(
    private readonly taskHistoryRepo: TaskHistoryRepo,
    private readonly s3Service: S3Service,
    private readonly configService: ConfigurationService,
  ) {}

  async addTaskHistory(
    taskHistory: TasksHistoryEntity,
    taskId: string,
  ): Promise<TasksHistoryEntity> {
    const status = checkTaskStatus(taskHistory.comment);
    return this.taskHistoryRepo.create(taskHistory, taskId, status);
  }

  async getPresignedUploadUrl(
    taskId: string,
    tasksHistoryId: string,
    userId: string,
    mime_type: string,
  ): Promise<string> {
    const imgName = uuidv4();

    const key = `uploads/${userId}/tasks/${taskId}/task-history/${tasksHistoryId}/${imgName}.${
      mime_type.split('/')[1]
    }`;
    return this.s3Service.getPresignedUploadUri(
      this.configService.s3().bucket,
      this.configService.s3().region,
      key,
    );
    // return this.s3Service.getPresignedUploadUrl(
    //   taskId,
    //   tasksHistoryId,
    //   userId,
    //   mime_type,
    // );
  }

  async getPresignedDowanloadUrl(
    taskId: string,
    tasksHistoryId: string,
    userId: string,
    img: string,
  ): Promise<string> {
    const key = `uploads/${userId}/tasks/${taskId}/task-history/${tasksHistoryId}/${img}`;
    return this.s3Service.getPresignedDowanloadUri(
      this.configService.s3().bucket,
      this.configService.s3().region,
      key,
    );
    // return this.s3Service.getPresignedDowanloadUrl(
    //   taskId,
    //   tasksHistoryId,
    //   userId,
    //   img,
    // );
  }

  @OnEvent(TASK_COMMENT_IMAGE)
  async handleTaskCommentImage(event: any) {
    let record;

    if (event && event.env && event.env === 'prod') {
      const rec = JSON.parse(event?.msg.Message);
      record = rec.Records[0];
    } else {
      record = event.msg.Records[0];
    }

    const keyArr = record.s3.object.key.split('/');

    const taskId = keyArr[3];
    const tasksHistoryId = keyArr[5];
    const itemName = keyArr[6];

    this.taskHistoryRepo.updateMediaName(taskId, tasksHistoryId, itemName);
  }
}
