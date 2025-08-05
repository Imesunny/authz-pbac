export class FindQueryBuild {
  public findOpt: {
    filter?: Record<string, any>;
    projection?: Record<string, any>;
    populate?: Populate[];
    sort?: Record<string, any>;
    limit?: number;
  } = {};

  public withTenantId = true;

  where(filter: Record<string, any>): this {
    this.findOpt.filter = filter;
    return this;
  }

  select(projection: Record<string, any>): this {
    this.findOpt.projection = projection;
    return this;
  }

  populate(populate: Populate[]): this {
    this.findOpt.populate = populate;
    return this;
  }

  OrderBy(sort: Record<string, any>): this {
    this.findOpt.sort = sort;
    return this;
  }

  Limit(limit: number): this {
    this.findOpt.limit = limit;
    return this;
  }

  withTenant(withTenant: boolean): this {
    this.withTenantId = withTenant;
    return this;
  }

  build() {
    return this;
  }
}

export class Populate {
  path: string;
  model: string;
  populate?: {
    path: string;
    model: string;
  };
}
export class FindOneQueryBuild {
  public findUniqueOpt: {
    sort?: Record<string, any>;
    filter?: Record<string, any>;
    projection?: Record<string, any>;
    populate?: Populate[];
  } = {};

  public withTenantId = true;

  where(filter: Record<string, any>): this {
    this.findUniqueOpt.filter = filter;
    return this;
  }

  select(projection: Record<string, any>): this {
    this.findUniqueOpt.projection = projection;
    return this;
  }

  populate(populate: Populate[]): this {
    this.findUniqueOpt.populate = populate;
    return this;
  }

  withTenant(withTenant: boolean): this {
    this.withTenantId = withTenant;
    return this;
  }

  OrderBy(sort: Record<string, any>): this {
    this.findUniqueOpt.sort = sort;
    return this;
  }
  build() {
    return this;
  }
}
