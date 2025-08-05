export class DeleteOneBuild {
  public deleteOpts: {
    filter?: Record<string, any>;
  } = {};

  public withTenantId = true;

  where(filter: Record<string, any>): this {
    this.deleteOpts.filter = filter;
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

export class DeleteManyBuild {
  public deleteOpts: {
    filter?: Record<string, any>;
  } = {};

  public withTenantId = true;

  where(filter: Record<string, any>): this {
    this.deleteOpts.filter = filter;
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
export class DeleteByIDBuild {
  public deleteOpts: {
    id?: string;
  } = {};

  public withTenantId = true;

  Id(id: string): this {
    this.deleteOpts.id = id;
    return this;
  }

  withTenant(tenant: boolean): this {
    this.withTenantId = tenant;
    return this;
  }

  Build() {
    return this.deleteOpts;
  }
}
