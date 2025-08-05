import { Module } from '@nestjs/common';
import { ClsModule, ClsService } from 'nestjs-cls';

import { v4 as uuid } from 'uuid';
import { RequestContext } from '@shared/context/context.request';
import { ContextStore } from '@shared/context/context.store';

@Module({
  imports: [
    ClsModule.forRoot({
      global: true,
      middleware: {
        mount: true,
        idGenerator: () => uuid(),
      },
    }),
  ],
  providers: [
    RequestContext,
    {
      provide: ContextStore,
      useExisting: ClsService,
    },
  ],
  exports: [RequestContext],
})
export class ContextModule {}
