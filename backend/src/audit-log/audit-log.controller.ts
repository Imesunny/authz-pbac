import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { AuditLogService } from './audit-log.service';
import { CreateAuditLogDto } from './dto/create-audit-log.dto';
import { BadRequestHTTPException } from '@shared/error/error';

@Controller('audit-logs')
export class AuditLogController {
  constructor(private readonly service: AuditLogService) {}

  // @Post()
  // create(@Body() dto: CreateAuditLogDto) {
  //   return this.service.emit(dto);
  // }

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Get('entity/:entityId')
  findByEntityId(@Param('entityId') entityId: string) {
    if (!entityId?.trim()) {
      throw BadRequestHTTPException('EntityId is required');
    }

    return this.service.findByEntityId(entityId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }
}
