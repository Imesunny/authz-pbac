import { Injectable, NotFoundException } from '@nestjs/common';
import { AuditAction, CreateAuditLogDto } from './dto/create-audit-log.dto';
import { AuditLogDocument } from './entity/audit-log.entity';
import { AuditLogMapper } from './mapper/audit-log.mapper';
import { AuditLogRepository } from './repo/audit-log.repository';
import { RequestContext } from '@shared/context/context.request';

@Injectable()
export class AuditLogService {
  constructor(
    private readonly repository: AuditLogRepository,
    private readonly context: RequestContext,
  ) {}

  async emit(module: string, type: AuditAction, payload: Record<string, any>) {
    const dto = new CreateAuditLogDto();
    dto.action = type;
    dto.entityName = module;
    dto.metadata = payload;
    dto.entityId = payload.id;
    dto.performedBy = this.context.getUserId();

    return await this.repository.create(dto);
  }

  async findAll() {
    const logs = await this.repository.findAll();
    return logs.map(AuditLogMapper.toResponseDto);
  }

  async findOne(id: string) {
    const log = await this.repository.findById(id);
    if (!log) throw new NotFoundException('Audit log not found');
    return AuditLogMapper.toResponseDto(log as AuditLogDocument);
  }

  async findByEntityId(entityId: string) {
    const logs = await this.repository.findByEntityId(entityId);
    return logs.map(AuditLogMapper.toResponseDto);
  }

  // async emit(eventPayload: AuditEventPayload) {
  //   return this.AuditLogService.create(payload);

  //   this.eventEmitter.emit(this.AUDIT_EVENT, {
  //     ...eventPayload,
  //     entityName: eventPayload.module,
  //   });
  // }
}
