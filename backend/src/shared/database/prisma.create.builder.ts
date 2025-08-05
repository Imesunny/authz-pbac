export class CreateOneQueryBuild {
  public create: Record<string, any> = {
    data: undefined,
    include: undefined,
    select: undefined,
  };

  private withTenant: boolean = true;

  Data(data: any): CreateOneQueryBuild {
    this.create.data = data;
    return this;
  }

  Include(include: Record<string, any>): CreateOneQueryBuild {
    this.create.include = include;
    return this;
  }

  Select(select: Record<string, any>) {
    this.create.select = select;
    return this;
  }

  SetTenant(tenant: boolean): this {
    this.withTenant = tenant;
    return this;
  }

  GetTenant(): boolean {
    return this.withTenant;
  }
}

export class CreateManyQueryBuild {
  public create: Record<string, any> = {
    data: [],
    include: undefined,
    select: undefined,
  };

  private withTenant: boolean = true;

  Data(data: any[]): CreateManyQueryBuild {
    this.create.data = data;
    return this;
  }

  GetData(): any[] {
    return this.create.data;
  }

  Include(include: Record<string, any>): CreateManyQueryBuild {
    this.create.include = include;
    return this;
  }

  Select(select: Record<string, any>): CreateManyQueryBuild {
    this.create.select = select;
    return this;
  }

  SetTenant(tenant: boolean): CreateManyQueryBuild {
    this.withTenant = tenant;
    return this;
  }

  GetTenant(): boolean {
    return this.withTenant;
  }
}
