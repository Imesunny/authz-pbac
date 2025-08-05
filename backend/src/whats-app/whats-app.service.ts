import { forwardRef, Inject, Injectable } from '@nestjs/common';
import axios, { AxiosRequestConfig } from 'axios';
import { ConfigurationService } from '@shared/configuration/configuration.service';
import { TaskAreaType, TaskEntity } from '@tasks/entity/task.entity';
import { WhatsappRepo } from '@channel/whatsapp/repo/whats-app.repo';
import { WhatsAppMapper } from '@channel/whatsapp/mapper/whats-app.mapper';
import { whatsAppMessageEntity } from '@channel/whatsapp/entity/whtas-app-messege.entity';
import { UserService } from '@user/user.service';
import {
  SendMessageToNumberDTO,
  TaskMsgDto,
} from '@channel/whatsapp/dto/whats-app.dto';
import { checkTaskStatus, imageMimeTypes } from '@shared/utils/utils';
import { ApiClient } from '@shared/apiClient/api.client';
import { RequestBuilder } from '@shared/apiClient/request.builder';
import { WatiApiEndPoint } from '@channel/whatsapp/const';
import { APIMethod } from '@shared/apiClient/const';
import { TaskMapper } from '@tasks/mapper/task.mapper';
import { PolyhouseService } from '@farm/polyhouse/polyhouse.service';
import { parse } from 'url';
import * as fs from 'fs';
import { LoggerService } from '@shared/logger/logger';
@Injectable()
export class WhatsAppService {
  private readonly logger = new LoggerService(WhatsAppService.name);
  private watiApiClient: ApiClient;

  constructor(
    private readonly configService: ConfigurationService,
    private readonly whatsappRepo: WhatsappRepo,
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
    private readonly polyhouseService: PolyhouseService,
  ) {
    const baseURL =
      this.configService.whatsApp().baseURL +
      this.configService.whatsApp().tenantId +
      '/api/v1/';

    this.watiApiClient = new ApiClient(baseURL);
  }

  async callSendMessageApi(data: any) {
    const url = `https://graph.facebook.com/${
      this.configService.whatsApp().version
    }/${this.configService.whatsApp().phoneNumberId}/messages`;

    const config = {
      method: 'post',
      url,
      headers: {
        Authorization: `Bearer ${this.configService.whatsApp().accessToken}`,
        'Content-Type': 'application/json',
      },
      data: data,
    };
    return axios(config);
  }

  async sendWhataAppMessage(
    task: TaskEntity,
    activeOrgId: string,
    update?: boolean,
  ): Promise<TaskMsgDto | void> {
    const farmName = await this.whatsappRepo.getFarmData(task.farmId);
    // const createdFor = await this.whatsappRepo.getUserData(task.createdFor);
    // const createdBy = await this.whatsappRepo.getUserData(task.createdBy);

    const createdFor = await this.userService.getUser(
      task.createdFor,
      activeOrgId,
    );
    const createdBy = await this.userService.getUser(
      task.createdBy,
      activeOrgId,
    );

    const dataToSend = WhatsAppMapper.toTaskMsg(
      task,
      farmName,
      createdFor.phone,
      createdBy.firstName + ' ' + createdBy.lastName,
    );

    let taskArea: string;

    if (task.taskAreaType) {
      const polyhouse = await this.polyhouseService.getPolyhouse(
        task.farmId,
        task.polyhouseId as string,
      );
      switch (task.taskAreaType) {
        case TaskAreaType.POLYHOUSE:
          taskArea = `Polyhouse ${polyhouse.name}`;
          break;
        case TaskAreaType.NURSERY:
          const nursery = polyhouse.nurseries.find(
            (nursery) => nursery.nurseryId === task.nurseryId,
          );
          taskArea = `Nuersery ${nursery?.name} in polyhouse ${polyhouse.name}`;
          break;
        case TaskAreaType.ZONE:
          const zone = polyhouse.zones.find(
            (zone) => zone.zoneId === task.zoneId,
          );
          taskArea = `Zone ${zone?.name} in polyhouse ${polyhouse.name}`;
          break;
        default:
          taskArea = 'No task area';
          break;
      }
      dataToSend.taskArea = taskArea;
    }

    this.sendMessageToNumber(
      createdFor.phone.split('+')[1],
      TaskMapper.toCreateOrUpdateTaskWhatsAppMessage(dataToSend, update),
    )
      .then((res) => {
        this.logger.Log(
          `whatsApp message send success ${JSON.stringify(res.data)}`,
        );

        if (res?.data.result) {
          const create = {
            phone: createdFor.phone,
            userId: createdFor.userId,
            taskId: task.id,
            messegeId: res.data?.receivers[0]?.localMessageId,
            createdDate: new Date(),
          };
          this.whatsappRepo.createWhatsAppMessege(create);
          this.whatsappRepo.updateTask(
            {
              isWhatsAppMsgSent: true,
              updatedBy: task.createdBy,
              updatedDate: new Date(),
            },
            task.id,
          );
        }
      })
      .catch((err) => {
        this.logger.Error(`whatsApp messege send failed ${err}`);
      });
    return dataToSend;
  }

  async getMediaUrl(MEDIA_ID: string): Promise<string | undefined> {
    try {
      const config = {
        method: 'get',
        url: `https://graph.facebook.com/${
          this.configService.whatsApp().version
        }/${MEDIA_ID}/`,
        headers: {
          Authorization: `Bearer ${this.configService.whatsApp().accessToken}`,
          'Content-Type': 'application/json',
        },
      };

      const response = await axios(config);

      const mediaData = response.data;
      const mediaUrl = mediaData?.url;
      this.logger.Log(`media url whatsapp ${mediaUrl}`);
      return mediaUrl;
    } catch (error) {
      this.logger.Error(
        `Error fetching media URL (WhatsApp) media id = ${MEDIA_ID}: ${error}`,
      );
      return undefined;
    }
  }

  async getBse64Data(MEDIA_ID: string): Promise<Buffer | undefined> {
    const url = await this.getMediaUrl(MEDIA_ID);

    if (url) {
      try {
        const config: AxiosRequestConfig = {
          method: 'get',
          url: `${url}`,
          headers: {
            Authorization: `Bearer ${
              this.configService.whatsApp().accessToken
            }`,
            'Content-Type': 'application/json',
          },
          responseType: 'arraybuffer',
        };
        const img = await axios(config);
        const returnedB64 = Buffer.from(img.data).toString('base64');
        // const type = returnedB64.split(';')[0].split('/')[1];
        const buffer = Buffer.from(
          returnedB64.replace(/^data:image\/\w+;base64,/, ''),
          'base64',
        );

        this.logger.Log('whatsApp image base64 conversion done');
        return buffer;
      } catch (error) {
        this.logger.Error(`getting base64 image error ${error}`);
        return undefined;
      }
    } else {
      return undefined;
    }
  }

  async handleWhatsAppReply(
    fromPhone: string,
    msgText: string,
    MEDIA_ID: string | null,
    mime_type: string | null,
    messegeId: string | undefined | null,
  ): Promise<void> {
    let whatsAppMsgData: whatsAppMessageEntity;
    if (messegeId) {
      whatsAppMsgData = await this.whatsappRepo.getWhatsAppMessege({
        messegeId,
      });
    } else {
      whatsAppMsgData = await this.whatsappRepo.getWhatsAppMessege({
        phone: '+' + fromPhone,
      });
      // throw BadRequestHTTPException('Invalid messegeId from webhook');
    }

    if (whatsAppMsgData) {
      if (msgText && !MEDIA_ID) {
        const status = checkTaskStatus(msgText);
        this.whatsappRepo.createTaskHistory(
          WhatsAppMapper.toTaskHistory(whatsAppMsgData, msgText),
          status,
        );
        this.logger.Log('whatsApp text saved in db');
      }
      if (MEDIA_ID) {
        const parsedUrl = parse(MEDIA_ID, true);
        const fileName = parsedUrl.query.fileName as string;
        const fileExtension = fileName.split('.')[1];
        if (!imageMimeTypes[fileExtension]) {
          this.logger.Error('Invalid media type');
          return;
        }

        const imageSrc = await this.getBase64ImageFromWati(fileName);
        const comment = msgText
          ? `<div> <img style="max-width: 300px; height: auto;" src="${imageSrc}"/><p>${msgText}</p> </div>`
          : `<img style="max-width: 300px; height: auto;" src="${imageSrc}"/>`;
        await this.whatsappRepo.createTaskHistory(
          WhatsAppMapper.toTaskHistory(whatsAppMsgData, comment),
        );
      }
    } else {
      this.logger.Log('phone number not found in db');
    }
  }

  async sendMessageToNumber(phone: string, template: SendMessageToNumberDTO) {
    const buildRequest = new RequestBuilder(
      APIMethod.POST,
      WatiApiEndPoint.sendTemplateMessage,
    )
      .setData(template)
      .setQueryParam('whatsappNumber', phone)
      .setHeader('Authorization', this.configService.whatsApp().token);

    this.watiApiClient.setBaseURL(
      this.configService.whatsApp().baseURL +
        this.configService.whatsApp().tenantId +
        '/api/v2',
    );
    const result = this.watiApiClient.request<any>(buildRequest);

    this.watiApiClient.setBaseURL(
      this.configService.whatsApp().baseURL +
        this.configService.whatsApp().tenantId +
        '/api/v1',
    );

    return result;
  }

  async getBase64ImageFromWati(fileName: string) {
    const buildRequest = new RequestBuilder(
      APIMethod.GET,
      WatiApiEndPoint.getMedia,
    )
      .setQueryParam('fileName', fileName)
      .setHeader('Authorization', this.configService.whatsApp().token);

    try {
      this.watiApiClient.setRespnseType('arraybuffer');
      const res = await this.watiApiClient.request<any>(buildRequest);
      this.watiApiClient.setRespnseType('json');
      fs.writeFileSync('sample.jpg', res?.data, 'binary');
      const buffer = Buffer.from(res?.data, 'binary');
      const base64 = buffer.toString('base64');
      return `data:image/png;base64,${base64}`;
    } catch (e) {
      this.logger.error('error in getting image from wati');
      return '';
    }
  }
  async replaceWhatsAppMessageID(
    localMessageId: string,
    whatsappMessageId: string,
  ) {
    this.whatsappRepo.updateWhatsAppMessageId(
      localMessageId,
      whatsappMessageId,
    );
  }
}
