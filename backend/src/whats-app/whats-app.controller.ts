import {
  Controller,
  Get,
  Post,
  HttpCode,
  HttpStatus,
  Body,
  SetMetadata,
  Query,
  Logger,
} from '@nestjs/common';
import { WhatsAppService } from '@channel/whatsapp/whats-app.service';
import {
  SendMessageDTO,
  WebhookReqBodyDto,
} from '@channel/whatsapp/dto/whats-app.dto';
import { Public } from '@auth/decorators/public.decorator';

const AllowUnauthorizedRequest = () =>
  SetMetadata('allowUnauthorizedRequest', true);
const AllowWithoutOrganisationIdHeaderRequest = () =>
  SetMetadata('allowWithoutOrganisationIdHeaderRequest', true);

@Controller('webhook')
export class WhatsAppController {
  constructor(private readonly whatsAppService: WhatsAppService) {}
  @Public()
  @AllowUnauthorizedRequest()
  @AllowWithoutOrganisationIdHeaderRequest()
  @Post()
  @HttpCode(HttpStatus.OK)
  async postRequest(@Body() reqBody: SendMessageDTO): Promise<void> {
    if (reqBody.eventType === 'templateMessageSent_v2') {
      this.whatsAppService.replaceWhatsAppMessageID(
        reqBody.localMessageId,
        reqBody.whatsappMessageId,
      );
    }
    if (reqBody.eventType === 'message') {
      this.whatsAppService.handleWhatsAppReply(
        reqBody.waId as string,
        reqBody.text as string,
        reqBody.data as string,
        null,
        reqBody.replyContextId as string,
      );
    }
    // reqBody = reqBody as WebhookReqBodyDto;
    // if (reqBody.object) {
    //   Logger.log('webhook payload  : ', JSON.stringify(reqBody));
    //   if (
    //     reqBody.entry &&
    //     reqBody.entry[0].changes &&
    //     reqBody.entry[0].changes[0] &&
    //     reqBody.entry[0].changes[0].value.messages &&
    //     reqBody.entry[0].changes[0].value.messages[0]
    //   ) {
    //     const from = reqBody.entry[0].changes[0].value.messages[0].from;
    //     const isText =
    //       reqBody.entry[0].changes[0].value.messages[0].type == 'text'
    //         ? true
    //         : false;
    //     const isImage =
    //       reqBody.entry[0].changes[0].value.messages[0].type == 'image'
    //         ? true
    //         : false;
    //     const isVideo =
    //       reqBody.entry[0].changes[0].value.messages[0].type == 'video'
    //         ? true
    //         : false;
    //     const isCaption =
    //       reqBody.entry[0].changes[0].value.messages[0].type == 'image' &&
    //       reqBody.entry[0].changes[0].value.messages[0].image?.caption
    //         ? true
    //         : false;
    //     const msg_body = isText
    //       ? reqBody.entry[0].changes[0].value.messages[0].text.body
    //       : isCaption
    //       ? reqBody.entry[0].changes[0].value.messages[0].image?.caption
    //       : '';
    //     const mime_type = isImage
    //       ? reqBody.entry[0].changes[0].value.messages[0].image.mime_type
    //       : isVideo
    //       ? reqBody.entry[0].changes[0].value.messages[0].video.mime_type
    //       : null;
    //     const MEDIA_ID = isImage
    //       ? reqBody.entry[0].changes[0].value.messages[0].image.id
    //       : isVideo
    //       ? reqBody.entry[0].changes[0].value.messages[0].video.id
    //       : null;
    //     const messegeId =
    //       reqBody.entry[0].changes[0].value.messages[0]?.context?.id;
    //     //from = from.substring(2);
    //     this.whatsAppService.handleWhatsAppReply(
    //       from,
    //       msg_body as string,
    //       MEDIA_ID,
    //       mime_type,
    //       messegeId,
    //     );
    //   }
    // }
  }

  @Public()
  @AllowUnauthorizedRequest()
  @AllowWithoutOrganisationIdHeaderRequest()
  @Get()
  @HttpCode(HttpStatus.OK)
  async getRequest(
    @Query('hub.mode') mode: string,
    @Query('hub.verify_token') token: string,
    @Query('hub.challenge') challenge: string,
  ): Promise<any> {
    if (mode && token && challenge) {
      if (mode === 'subscribe' && token === 'tokenbykamal') {
        return challenge;
      } else {
        return '';
      }
    }
    return '';
  }
}
