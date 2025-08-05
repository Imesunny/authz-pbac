import { Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  // status(status: any, taskId: string): import('../../tasks/entity/task.entity').TaskEntity | PromiseLike<import('../../tasks/entity/task.entity').TaskEntity> {
  //   throw new Error('Method not implemented.');
  // }

  // constructor(private readonly confugrationService: ConfigurationService) {
  //   super();
  // }

  async onModuleInit() {
    await this.$connect();
  }

  // async enableShutdownHooks(app: INestApplication) {
  //   this.$on('beforeExit', async () => {
  //     await app.close();
  //   });
  // }
}
