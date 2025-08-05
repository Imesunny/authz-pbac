export class FindQueryBuild {
  public findOpt: Record<string, any> = {
    where: undefined,
    select: undefined,
    include: undefined,
    orderBy: undefined,
    take: undefined,
  };

  public withTenant: boolean = true;

  Where(where: any): FindQueryBuild {
    this.findOpt.where = where;
    return this;
  }

  Select(select: any): FindQueryBuild {
    this.findOpt.select = select;
    return this;
  }

  Include(include: any): FindQueryBuild {
    this.findOpt.include = include;
    return this;
  }

  OrderBy(orderBy: any): FindQueryBuild {
    this.findOpt.orderBy = orderBy;
    return this;
  }

  Limit(limit: number): FindQueryBuild {
    this.findOpt.take = limit;
    return this;
  }

  WithTenant(withTenant: boolean): FindQueryBuild {
    this.withTenant = withTenant;
    return this;
  }
}

export class FindOneQueryBuild {
  public findUniqueOpt: Record<string, any> = {
    where: undefined,
    select: undefined,
    include: undefined,
  };
  public withTenant: boolean = true;

  Where(where: any): FindOneQueryBuild {
    this.findUniqueOpt.where = where;
    return this;
  }

  Select(select: any): FindOneQueryBuild {
    this.findUniqueOpt.select = select;
    return this;
  }

  Include(include: any): FindOneQueryBuild {
    this.findUniqueOpt.include = include;
    return this;
  }

  WithTenant(withTenant: boolean): FindOneQueryBuild {
    this.withTenant = withTenant;
    return this;
  }
}
