import { Injectable, Logger, Inject } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { Cache } from 'cache-manager';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { RuleExecutorService } from './ruleStrategy/rule-executor.service';
import { AlertRuleRepo } from './repo/alert.rule.repo';

//import { NotificationChannel } from '@alert/dto/alert.rule.dto';
@Injectable()
export class JsonRulesService {
  private readonly logger = new Logger(JsonRulesService.name);

  constructor(
    private readonly alertRuleRepo: AlertRuleRepo,
    private readonly ruleExecutorService: RuleExecutorService,
    @Inject(CACHE_MANAGER) private deviceCache: Cache,
    private eventEmitter: EventEmitter2,
  ) {}

  // @OnEvent(SEND_DEVICE_UP_NOTIFICATION)
  // async sendDeviceUpNotification(
  //   pingPacket: DeviceStatusEventData,
  // ): Promise<void> {
  //   const rules = await this.alertRuleRepo.getAlertConfig({
  //     type: 'deviceStatusUp',
  //     entityId: pingPacket.deviceId,
  //     organisationId: pingPacket.organisationId,
  //   });

  //   if (rules && rules.length) {
  //     this.ruleExecutorService.setStrategy(new DeviceStatusRuleStrategy());
  //     this.ruleExecutorService.executeRule(
  //       rules[0],
  //       { deviceStatus: 'up' },
  //       this.eventEmitter,
  //     );
  //   }
  // }

  // @OnEvent(DEVICE_STATUS_DOWN)
  // async handleDeviceDownRule(pingPacket: DeviceStatusEventData): Promise<void> {
  //   const rules = await this.alertRuleRepo.getAlertConfig({
  //     type: 'deviceStatusDown',
  //     entityId: pingPacket.deviceId,
  //     organisationId: pingPacket.organisationId,
  //   });

  //   if (
  //     rules &&
  //     rules.length &&
  //     this.isEligibleToSendNotification(
  //       rules[0].periodicity,
  //       rules[0].lastNotificationSent,
  //     )
  //   ) {
  //     if (rules && rules.length) {
  //       this.ruleExecutorService.setStrategy(new DeviceStatusRuleStrategy());
  //       this.ruleExecutorService.executeRule(
  //         rules[0],
  //         { deviceStatus: 'down' },
  //         this.eventEmitter,
  //       );
  //     }
  //   }

  //   if (rules[0]?.periodicity) {
  //     const dvTimer:
  //       | {
  //           lastPacketTime: Date;
  //           timerId?: string;
  //         }
  //       | undefined = await this.deviceCache.get(
  //       pingPacket.deviceId + pingPacket.farmId,
  //     );
  //     if (dvTimer && dvTimer.timerId) {
  //       clearTimeout(dvTimer?.timerId);
  //     }

  //     const timer = setTimeout(() => {
  //       this.eventEmitter.emit(DEVICE_STATUS_DOWN, {
  //         deviceId: pingPacket.deviceId,
  //         organisationId: pingPacket.organisationId,
  //         farmId: pingPacket.farmId,
  //       });

  //       clearTimeout(dvTimer?.timerId);
  //     }, 1000 * 60 * rules[0].periodicity * 60);

  //     const timerId = timer[Symbol.toPrimitive]();

  //     this.deviceCache.set(pingPacket.deviceId + pingPacket.farmId, {
  //       lastPacketTime: new Date(),
  //       timerId: JSON.stringify(timerId),
  //     });
  //   }
  // }

  // @OnEvent(SENSOR_EVENT_RECEIVED)
  // async handleSensorDataRule(sensorData: SqsMsgDto): Promise<void> {
  //   sensorData.events[0].payload.map(async (pl) => {
  //     const rules = await this.alertRuleRepo.getAlertConfig({
  //       entityId: pl.sensorId,
  //       organisationId: sensorData.organisation.id,
  //       farmId: sensorData.farm.id,
  //     });

  //     if (
  //       rules &&
  //       rules.length &&
  //       this.isEligibleToSendNotification(
  //         rules[0].periodicity,
  //         rules[0].lastNotificationSent,
  //       )
  //     ) {
  //       this.ruleExecutorService.setStrategy(new SensorRuleStrategy());
  //       this.ruleExecutorService.executeRule(
  //         rules[0],
  //         { [rules[0].type]: pl.value },
  //         this.eventEmitter,
  //       );
  //     }
  //   });
  // }

  // @Cron(CronExpression.EVERY_10_SECONDS)
  // async handleLifeCycleRule(): Promise<void> {
  //   const aletrs = await this.alertRuleRepo.getLifeCycleRules();
  //   aletrs.map(async (alert) => {
  //     if (
  //       this.isEligibleToSendNotification(
  //         alert.periodicity,
  //         alert.lastNotificationSent,
  //       )
  //     ) {
  //       const instance = await this.alertRuleRepo.getWorkflowInstance(
  //         alert.resourceId,
  //       );
  //       let stage = null;
  //       if (instance?.workflowInstanceSteps) {
  //         stage = instance.workflowInstanceSteps.find(
  //           (stp) => stp.stepId === alert.entityId,
  //         );
  //       }

  //       if (stage) {
  //         const startDate = stage?.startDate;

  //         if (startDate) {
  //           const day = this.dayDifference(new Date(), new Date(startDate));
  //           this.ruleExecutorService.setStrategy(new LifeCycleRuleStrategy());
  //           this.ruleExecutorService.executeRule(
  //             alert,
  //             { day: day },
  //             this.eventEmitter,
  //           );
  //         }
  //       }
  //     }
  //   });
  //   // const instance = await this.alertRuleRepo.getLifeCycles();
  //   // instance.map((ins) => {
  //   //   ins.workflowInstanceSteps.map(async (stp) => {
  //   //     const startDate = stp?.startDate;
  //   //     if (startDate) {
  //   //       const day = this.dayDifference(new Date(), new Date(startDate));
  //   //       if (day >= 2 && day <= 3) {
  //   //         const rules = await this.alertRuleRepo.getAlertRule({
  //   //           type: stp.name,
  //   //           entityId: ins.workflowInstanceId,
  //   //           organisationId: ins.organisationId,
  //   //         });

  //   //         if (rules && rules.length) {
  //   //           this.ruleExecutorService.setStrategy(new LifeCycleRuleStrategy());
  //   //           this.ruleExecutorService.executeRule(
  //   //             rules[0],
  //   //             { day: day },
  //   //             this.eventEmitter,
  //   //           );
  //   //         }
  //   //       }
  //   //     }
  //   //   });
  //   // });
  // }

  dayDifference(startDate: Date, endDate: Date) {
    const startMillis = startDate.getTime();
    const endMillis = endDate.getTime();

    const differenceMillis = endMillis - startMillis;

    const differenceDays = Math.ceil(differenceMillis / (1000 * 60 * 60 * 24));

    return differenceDays;
  }

  isEligibleToSendNotification(
    frequency: number,
    lastNotificationSent: Date,
  ): boolean {
    if (lastNotificationSent && frequency) {
      const givenDate = new Date(lastNotificationSent);
      const currentDate = new Date();
      const timeDifference = currentDate.getTime() - givenDate.getTime();
      const differenceInHours = timeDifference / (1000 * 60 * 60);
      return differenceInHours >= frequency;
    }
    return true;
  }
}
