import {
  Controller,
  Get,
  Post,
  HttpCode,
  HttpStatus,
  Body,
  Param,
} from '@nestjs/common';
import { TaskHistoryService } from '@tasks/task-history/task-history.service';
import {
  CreateTaskHistory,
  TasksHistoryResponseDto,
} from '@tasks/dto/task.dto';
import { UserService } from '@user/user.service';
import { TaskMapper } from '@tasks/mapper/task.mapper';
import { CurrentUser } from '@shared/userContext/user.decorator';
import { ReqUser } from '@auth/dto/login.auth.dto';

@Controller('tasks')
export class TaskHistoryController {
  constructor(
    private readonly taskHistoryService: TaskHistoryService,
    private readonly userService: UserService,
  ) {}

  @Post(':taskId/task-history')
  @HttpCode(HttpStatus.CREATED)
  async addTaskHistory(
    @Param('taskId') taskId: string,
    @Body() taskHistory: CreateTaskHistory,
    @CurrentUser() currentUser: ReqUser,
  ): Promise<TasksHistoryResponseDto> {
    const th = await this.taskHistoryService.addTaskHistory(
      TaskMapper.toTaskHistoryEntity(taskHistory, taskId, currentUser.idUser),
      taskId,
    );
    const name = await this.userService.getUserName(th.createdBy);
    return TaskMapper.toTaskHistoryResponseDto(th, name);
  }

  @Get(':taskId/task-history/:tasksHistoryId/presigned-url')
  async getPresignedUoloadUrl(
    @Param('taskId') taskId: string,
    @Param('tasksHistoryId') tasksHistoryId: string,
    @CurrentUser() currentUser: ReqUser,
  ): Promise<string> {
    return this.taskHistoryService.getPresignedUploadUrl(
      taskId,
      tasksHistoryId,
      currentUser.idUser,
      'image/jpg',
    );
  }

  @Get(
    ':taskId/task-history/:tasksHistoryId/presigned-dowanload-url/:userId/:img',
  )
  async getPresignedDowanloadUrl(
    @Param('taskId') taskId: string,
    @Param('tasksHistoryId') tasksHistoryId: string,
    @Param('userId') userId: string,
    @Param('img') img: string,
  ): Promise<string> {
    return this.taskHistoryService.getPresignedDowanloadUrl(
      taskId,
      tasksHistoryId,
      userId,
      img,
    );
  }
}
