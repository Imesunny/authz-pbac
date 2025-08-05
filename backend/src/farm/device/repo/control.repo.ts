import { UpdateControlDTO } from '@farm/dto/control.dto';
import { Control, ControlDocument } from '@farm/entity/controls.entity';
import { InjectModel } from '@nestjs/mongoose';
import { QueryBuilder } from '@shared/mongoose/mongoose.query';
import { MongooseQueryExecute } from '@shared/mongoose/mongoose.query.execute';
import { BaseRepositoryV2 } from '@shared/repo/base.repo.v2';
import { Model } from 'mongoose';

export class ControlRepository extends BaseRepositoryV2<Control> {
  constructor(
    @InjectModel(Control.name)
    public readonly deviceConfigModel: Model<Control>,
    public query: MongooseQueryExecute,
    public queryBuild: QueryBuilder,
  ) {
    super(query, deviceConfigModel);
  }

  async createControls(data: Control[]): Promise<ControlDocument[]> {
    return this.createMany<ControlDocument>(
      this.queryBuild.createManyBuilder().data(data).build(),
    );
  }

  async createControl(data: Control): Promise<ControlDocument> {
    return this.createOne<ControlDocument>(
      this.queryBuild.createBuilder().data(data).build(),
    );
  }

  async getControlById(id: string): Promise<ControlDocument> {
    return this.findOne<ControlDocument>(
      this.queryBuild
        .findOneBuilder()
        .where({ _id: id })
        .withTenant(false)
        .build(),
    );
  }

  async updateControlById(
    id: string,
    data: UpdateControlDTO,
  ): Promise<ControlDocument> {
    return this.updateById<ControlDocument>(
      this.queryBuild
        .updateByIdBuilder()
        .id(id)
        .data(data)
        .withTenant(false)
        .build(),
    );
  }

  async getControlsByArea(
    areaId: string,
    areaType: string,
  ): Promise<ControlDocument[]> {
    return this.findMany<ControlDocument>(
      this.queryBuild
        .findBuilder()
        .where({ areaId, areaType })
        .withTenant(false)
        .build(),
    );
  }

  async getControlsByDeviceId(deviceId: string): Promise<ControlDocument[]> {
    return this.findMany<ControlDocument>(
      this.queryBuild
        .findBuilder()
        .where({ deviceId })
        .withTenant(false)
        .build(),
    );
  }
}
