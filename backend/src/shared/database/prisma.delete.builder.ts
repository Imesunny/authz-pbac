import { Injectable, Scope } from '@nestjs/common';

export class DeleteByIDBuild {}

@Injectable({ scope: Scope.REQUEST })
export class DeleteOneBuild {
  public deleteOpts: Record<string, any> = {
    where: undefined,
  };
  public withTenant: boolean = true;

  Where(cond: any): DeleteOneBuild {
    this.deleteOpts.where = cond;
    return this;
  }

  WithTenant(tenant: boolean): DeleteOneBuild {
    this.withTenant = tenant;
    return this;
  }
}
