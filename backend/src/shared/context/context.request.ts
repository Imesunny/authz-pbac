import { Injectable } from '@nestjs/common';
import { ClsService } from 'nestjs-cls';
import { orgID, userID } from '@shared/context/const';

@Injectable()
export class RequestContext {
  constructor(public readonly cls: ClsService) {}

  toString = () => `{${orgID} : ` + this.getOrganisationId() + `}`;
  setOrganisationId = (id: string) => this.cls.set(orgID, id);
  getOrganisationId = () => this.cls.get(orgID);
  setUserId = (id: string) => this.cls.set(userID, id);
  getUserId = () => this.cls.get(userID);

  getContextStore = async () => this.cls;
}
