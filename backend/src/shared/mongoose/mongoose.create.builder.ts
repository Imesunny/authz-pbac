import { Populate } from './mongoose.find.builder';

export class CreateOneQueryBuild {
  public create: {
    data?: any;
    populate?: Populate[];
    projection?: Record<string, any>;
  } = {};

  public withTenant = true;

  data(data: any): this {
    this.create.data = data;
    return this;
  }

  populate(populate: Populate[]): this {
    this.create.populate = populate;
    return this;
  }

  select(projection: Record<string, any>): this {
    this.create.projection = projection;
    return this;
  }

  setTenant(tenant: boolean): this {
    this.withTenant = tenant;
    return this;
  }

  getTenant(): boolean {
    return this.withTenant;
  }

  build() {
    return this;
  }
}

export class CreateManyQueryBuild {
  public create: {
    data: any[];
    populate?: string | string[];
    projection?: Record<string, any>;
  } = { data: [] };

  public withTenant = true;

  data(data: any[]): this {
    this.create.data = data;
    return this;
  }

  getData(): any[] {
    return this.create.data;
  }

  populate(populate: string | string[]): this {
    this.create.populate = populate;
    return this;
  }

  select(projection: Record<string, any>): this {
    this.create.projection = projection;
    return this;
  }

  setTenant(tenant: boolean): this {
    this.withTenant = tenant;
    return this;
  }

  getTenant(): boolean {
    return this.withTenant;
  }

  build() {
    return this;
  }
}
