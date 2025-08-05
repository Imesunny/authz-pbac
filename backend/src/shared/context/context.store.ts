import { ClsService, ClsStore } from 'nestjs-cls';
import { AsyncLocalStorage } from 'node:async_hooks';

interface IContextStore extends ClsStore {
  organisationId: string;
  phone: string;
  idUser: string;
  isVerifiedByAdmin: boolean;
  role: string;
}

const asyncLocalStorage = new AsyncLocalStorage<IContextStore>();

export class ContextStore extends ClsService<IContextStore> {
  constructor() {
    super(asyncLocalStorage);
  }
}
