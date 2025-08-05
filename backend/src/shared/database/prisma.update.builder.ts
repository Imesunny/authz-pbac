export class UpdateOneBuild {
  public updateOpts: Record<string, any> = {
    where: undefined,
    data: undefined,
    include: undefined,
  };
  public withTenant: boolean = true;

  Where(cond: any): UpdateOneBuild {
    this.updateOpts.where = cond;
    return this;
  }

  Data(data: any): UpdateOneBuild {
    this.updateOpts.data = data;
    return this;
  }

  WithTenant(tenant: boolean): UpdateOneBuild {
    this.withTenant = tenant;
    return this;
  }
}

export class UpdateByIdBuild {
  public updateOpts: Record<string, any> = {
    where: undefined,
    data: undefined,
    include: undefined,
  };
  public withTenant: boolean = true;

  Id(id: string): UpdateByIdBuild {
    this.updateOpts.where = { id };
    return this;
  }

  Data(data: any): UpdateByIdBuild {
    this.updateOpts.data = data;
    return this;
  }

  Include(include: any): UpdateByIdBuild {
    this.updateOpts.include = include;
    return this;
  }

  WithTenant(tenant: boolean): UpdateByIdBuild {
    this.withTenant = tenant;
    return this;
  }
}
