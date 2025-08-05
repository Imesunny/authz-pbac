import { Populate } from './mongoose.find.builder';
import { Types } from 'mongoose';
export class UpdateOneBuild {
  public updateOpts: {
    filter?: Record<string, any>;
    data?: Record<string, any>;
    populate?: Populate[];
  } = {};

  public withTenantId = true;

  public buildUpdateOperators(payload: any): any {
    const flatUpdate = this.flattenObject(payload);
    return Object.keys(flatUpdate).length > 0 ? { $set: flatUpdate } : {};
  }

  private flattenObject(
    obj: Record<string, any>,
    parentKey: string = '',
    result: Record<string, any> = {},
  ): Record<string, any> {
    for (const [key, value] of Object.entries(obj)) {
      const path = parentKey ? `${parentKey}.${key}` : key;

      if (this.shouldFlatten(value)) {
        this.flattenObject(value, path, result);
      } else {
        result[path] = value;
      }
    }
    return result;
  }

  private shouldFlatten(value: any): boolean {
    return (
      this.isObject(value) &&
      !Array.isArray(value) &&
      !this.isMongoObjectId(value)
    );
  }

  private isObject(value: any): boolean {
    return typeof value === 'object' && value !== null;
  }

  private isMongoObjectId(value: any): boolean {
    return value instanceof Types.ObjectId;
  }
  where(filter: Record<string, any>): this {
    this.updateOpts.filter = filter;
    return this;
  }

  data(data: Record<string, any>): this {
    this.updateOpts.data = this.buildUpdateOperators(data);
    return this;
  }
  populate(populate: Populate[]): this {
    this.updateOpts.populate = populate;
    return this;
  }

  withTenant(tenant: boolean): this {
    this.withTenantId = tenant;
    return this;
  }

  build() {
    return this;
  }
}

export class UpdateByIdBuild {
  public updateOpts: {
    id?: string;
    data?: Record<string, any>;
    populate?: Populate[];
  } = {};

  public withTenantId = true;

  id(id: string): this {
    this.updateOpts.id = id;
    return this;
  }
  populate(populate: Populate[]): this {
    this.updateOpts.populate = populate;
    return this;
  }
  data(data: Record<string, any>): this {
    this.updateOpts.data = data;
    return this;
  }

  withTenant(tenant: boolean): this {
    this.withTenantId = tenant;
    return this;
  }

  build() {
    return this;
  }
}
