import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ConfigurationService } from '@configuration/configuration.service';
import configuration from '@configuration/configuration.loader';

@Module({
  imports: [
    ConfigModule,
    ConfigModule.forRoot({
      load: [configuration],
      cache: true,
      ignoreEnvFile: true,
      ignoreEnvVars: false,
      isGlobal: true,
    }),
  ],
  providers: [ConfigurationService],
  exports: [ConfigurationService],
})
export class ConfigurationModule {}
