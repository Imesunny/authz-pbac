import {
  Controller,
  Body,
  Get,
  Post,
  Patch,
  Put,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  Query,
  DefaultValuePipe,
  ParseIntPipe,
} from '@nestjs/common';
import { TaskService } from '@tasks/tasks.service';
import {
  CreateTaskDto,
  UpdateTaskDto,
  TaskResponseDto,
} from '@tasks/dto/task.dto';
import { TaskMapper } from '@tasks/mapper/task.mapper';
import { CurrentUser } from '@shared/userContext/user.decorator';
import { ReqUser } from '@auth/dto/login.auth.dto';

@Controller('tasks')
export class TaskController {
  constructor(
    private readonly taskService: TaskService,
    private taskMapper: TaskMapper,
  ) {}
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async addTask(@Body() task: CreateTaskDto): Promise<TaskResponseDto> {
    const taskEntity = await this.taskService.addTask(
      this.taskMapper.toCreateTask(task),
    );
    const users = await this.taskService.getTaskUsersName([{ ...taskEntity }]);
    return TaskMapper.toTaskResponse(taskEntity, users);
  }

  @Patch(':taskId/:status')
  @HttpCode(HttpStatus.OK)
  async updateTaskStatus(
    @Param('taskId') taskId: string,
    @Param('status') status: string,
    @CurrentUser() currentUser: ReqUser,
  ): Promise<TaskResponseDto> {
    const task = await this.taskService.updateTaskStatus(
      taskId,
      TaskMapper.toUpdateTaskStatusEntity(status, currentUser.idUser),
    );
    const users = await this.taskService.getTaskUsersName([{ ...task }]);
    return TaskMapper.toTaskResponse(task, users);
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async getAllTask(
    @Param('id') id: string,
    @Query('skip', new DefaultValuePipe(0), ParseIntPipe) skip: number,
    @Query('take', new DefaultValuePipe(5), ParseIntPipe) take: number,
    @Query('status') status: string | undefined,
  ): Promise<{ total: number; tasks: TaskResponseDto[] }> {
    const { tasks, total } = await this.taskService.getAllTask(
      id,
      skip,
      take,
      status,
    );

    const users = await this.taskService.getTaskUsersName(tasks);
    const res = tasks.map((item) => TaskMapper.toTaskResponse(item, users));

    return {
      total,
      tasks: res,
    };
  }

  @Put(':taskId')
  @HttpCode(HttpStatus.OK)
  async updateTask(
    @Param('taskId') taskId: string,
    @Body() reqBody: UpdateTaskDto,
    @CurrentUser() currentUser: ReqUser,
  ): Promise<TaskResponseDto> {
    const task = await this.taskService.updateTask(
      taskId,
      TaskMapper.toUpdateTaskEntity(reqBody, currentUser.idUser),
    );
    const users = await this.taskService.getTaskUsersName([{ ...task }]);
    return TaskMapper.toTaskResponse(task, users);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteTask(@Param('id') id: string): Promise<void> {
    await this.taskService.deleteTask(id);
  }

  @Get('count/:id')
  @HttpCode(HttpStatus.OK)
  async getTaskCount(@Param('id') id: string): Promise<{ taskCount: number }> {
    return this.taskService.getTaskCount(id);
  }
}
