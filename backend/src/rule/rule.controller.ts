import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { RuleService } from './rule.service';
import { CreateRuleDTO, RuleDTO, UpdateRuleDTO } from './dto/rule.dto';
import { RuleMapper } from './mapper/rule.mapper';

@Controller('farms/:farmId')
export class RuleController {
  constructor(private readonly ruleService: RuleService) {}

  @Post('/rules')
  @HttpCode(HttpStatus.CREATED)
  async createRule(
    @Param('farmId') farmId: string,
    @Body() dto: CreateRuleDTO,
  ): Promise<RuleDTO> {
    const entity = RuleMapper.fromCreateRuleDtoToRuleEntity(dto, farmId);
    const createdRule = await this.ruleService.createRule(entity);

    return RuleMapper.fromRuleEntityToRuleDto(createdRule);
  }

  @Get('/rules/:id')
  @HttpCode(HttpStatus.OK)
  async getRuleById(@Param('id') id: string): Promise<RuleDTO> {
    const rule = await this.ruleService.getRuleById(id);

    return RuleMapper.fromRuleEntityToRuleDto(rule);
  }

  @Get('/rules')
  @HttpCode(HttpStatus.OK)
  async getRulesByFarmId(@Param('farmId') farmId: string): Promise<RuleDTO[]> {
    const rules = await this.ruleService.getRulesByFarmId(farmId);

    return rules.map((rule) => RuleMapper.fromRuleEntityToRuleDto(rule));
  }

  @Patch('/rules/:id')
  @HttpCode(HttpStatus.OK)
  async updateRuleById(
    @Param('id') id: string,
    @Body() dto: UpdateRuleDTO,
  ): Promise<RuleDTO> {
    const updatedRule = await this.ruleService.updateRuleById(id, dto);

    return RuleMapper.fromRuleEntityToRuleDto(updatedRule);
  }

  @Delete('/rules/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteRuleById(@Param('id') id: string) {
    await this.ruleService.deleteRuleById(id);
  }
}
