export class AggregateBuild {
  public pipeline: any = [];
  public withTenant: boolean = true;

  Match(stage: any): AggregateBuild {
    this.pipeline.push({
      $match: stage,
    });
    return this;
  }

  Sort(stage: any): AggregateBuild {
    this.pipeline.push({
      $sort: stage,
    });

    return this;
  }

  Unwind(stage: any): AggregateBuild {
    this.pipeline.push({
      $unwind: stage,
    });
    return this;
  }

  Group(stage: any): AggregateBuild {
    this.pipeline.push({
      $group: stage,
    });
    return this;
  }

  Lookup(stage: any): AggregateBuild {
    this.pipeline.push({
      $lookup: stage,
    });

    return this;
  }

  AddField(stage: any): AggregateBuild {
    this.pipeline.push({
      $addFields: stage,
    });

    return this;
  }

  WithTenant(withTenant: boolean): AggregateBuild {
    this.withTenant = withTenant;
    return this;
  }
}
