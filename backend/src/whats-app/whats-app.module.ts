import { Module, forwardRef } from '@nestjs/common';
import { WhatsAppController } from '@channel/whatsapp/whats-app.controller';
import { WhatsAppService } from '@channel/whatsapp/whats-app.service';
import { WhatsappRepo } from '@channel/whatsapp/repo/whats-app.repo';
import { UsersModule } from '@user/user.module';
import { FarmModule } from '@farm/farm.module';

@Module({
  imports: [forwardRef(() => UsersModule), forwardRef(() => FarmModule)],
  controllers: [WhatsAppController],
  providers: [WhatsAppService, WhatsappRepo],
  exports: [WhatsAppService, WhatsappRepo],
})
export class WhatsAppModule {}
