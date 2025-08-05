import {
  Controller,
  Body,
  Get,
  Post,
  Put,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
} from '@nestjs/common';
import { CurrentUser } from '@shared/userContext/user.decorator';
import { ReqUser } from '@auth/dto/login.auth.dto';
import {
  CreateWorkflowDto,
  WorkflowResponseDto,
  UpdateWorkflowDto,
} from '@workflow/dto/workflow.dto';
import { WorkflowService } from '@workflow/workflow.service';
import { WorkflowMapper } from '@workflow/mapper/workflow.mapper';

@Controller('workflow')
export class WorkflowController {
  constructor(private readonly workflowService: WorkflowService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async addWorkflow(
    @Body() workflow: CreateWorkflowDto,
    @CurrentUser() currentUser: ReqUser,
  ): Promise<WorkflowResponseDto> {
    const workflowEntity = await this.workflowService.addWorkflow(
      WorkflowMapper.toCreateWorkflow(workflow, currentUser),
      currentUser,
    );
    return WorkflowMapper.toWorkflowResponse(workflowEntity);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  async getAllWorkflow(
    @CurrentUser() currentUser: ReqUser,
  ): Promise<WorkflowResponseDto[]> {
    const workflows = await this.workflowService.getAllWorkflow(
      currentUser.organisationId,
    );

    return workflows.map((workflow) =>
      WorkflowMapper.toWorkflowResponse(workflow),
    );
  }

  @Get(':workflowId')
  @HttpCode(HttpStatus.OK)
  async getOneWorkflow(
    @Param('workflowId') workflowId: string,
  ): Promise<WorkflowResponseDto> {
    const workflow = await this.workflowService.getOneWorkflow(workflowId);

    return WorkflowMapper.toWorkflowResponse(workflow);
  }

  @Put(':workflowId')
  @HttpCode(HttpStatus.OK)
  async updateWorkflow(
    @Param('workflowId') workflowId: string,
    @Body() reqBody: UpdateWorkflowDto,
    @CurrentUser() currentUser: ReqUser,
  ): Promise<WorkflowResponseDto> {
    const workflow = await this.workflowService.updateWorkflow(
      workflowId,
      WorkflowMapper.toUpdateWorkflow(reqBody, currentUser.idUser),
      currentUser,
    );

    return WorkflowMapper.toWorkflowResponse(workflow);
  }

  @Delete(':workflowId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteWorkflow(@Param() workflowId: string): Promise<void> {
    this.workflowService.deleteWorkflow(workflowId);
  }
}
