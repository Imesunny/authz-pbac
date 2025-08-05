import { Global, Logger, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigurationModule } from '@shared/configuration/configuration.module';
import { ConfigurationService } from '@shared/configuration/configuration.service';
import * as mongoose from 'mongoose';
import { CreateOneQueryBuild } from './mongoose.create.builder';
import { DeleteOneBuild } from './mongoose.delete.builder';
import { FindOneQueryBuild, FindQueryBuild } from './mongoose.find.builder';
import { MongooseQueryExecute } from './mongoose.query.execute';
import { QueryBuilder } from './mongoose.query';
@Global()
@Module({
  imports: [
    MongooseModule.forRootAsync({
      imports: [ConfigurationModule],
      useFactory: async (configService: ConfigurationService) => ({
        uri: configService.database().url,
        onConnectionCreate: (connection: mongoose.Connection) => {
          connection.on('connected', () => {
            Logger.log('mongoose connected successfully');
          });
          connection.on('error', (error) => {
            Logger.error('mongoose connection error', error);
          });
          return connection;
        },
      }),
      inject: [ConfigurationService],
    }),
  ],
  providers: [
    CreateOneQueryBuild,
    DeleteOneBuild,
    FindQueryBuild,
    FindOneQueryBuild,
    MongooseQueryExecute,
    QueryBuilder,
  ],
  exports: [
    CreateOneQueryBuild,
    DeleteOneBuild,
    FindQueryBuild,
    FindOneQueryBuild,
    MongooseQueryExecute,
    QueryBuilder,
  ],
})
export class MongooseDBModule {}
