import { Module } from '@nestjs/common';
import { CacheModule } from '@nestjs/cache-manager';
import { AuthController } from '@auth/auth.controller';
import { AuthService } from '@auth/auth.service';
import { JwtStrategy } from '@auth/jwt.strategy';
import { ApiKeyStrategy } from '@auth/api-key.strategy';
import { PassportModule } from '@nestjs/passport';
import { UsersModule } from '@user/user.module';
import { FarmModule } from '@farm/farm.module';
import { WorkflowModule } from '@workflow/workflow.module';
import { WhatsAppModule } from '@channel/whatsapp/whats-app.module';
import { SensorModule } from '@sensor/sensor.module';
import { ApiKeyAuthGuard } from './guards/api-key-auth.guard';

@Module({
  imports: [
    PassportModule.register({ defaultStrategy: 'jwt' }),
    UsersModule,
    FarmModule,
    CacheModule.register({}),
    WorkflowModule,
    WhatsAppModule,
    SensorModule,
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy, ApiKeyStrategy, ApiKeyAuthGuard],
  exports: [AuthService, JwtStrategy, ApiKeyStrategy, ApiKeyAuthGuard],
})
export class AuthModule {}
