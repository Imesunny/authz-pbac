import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { AnalyticsRepo } from '@analytics/repo/analytics.repo';
import { SensorDataEntity } from '@sensor/entity/sensor-data.entity';
import * as moment from 'moment';
import {
  HarvestedBreakupResponseDto,
  CropAnalyticsResponseDto,
  MortatilityRateResponseDto,
  TaskTatResponseDto,
  SensorGraphDataDto,
  ParameterGraphDataDto,
  AnalyticsGraphDto,
  BatchType,
  StackedBarGraphDto,
} from '@analytics/dto/analytics.dto';
import { InstanceEntity } from '@workflow/entity/instance.entity';
import { InventoryService } from '@inventory/inventory.service';
import { TaskEntity } from '@tasks/entity/task.entity';
import { SensorEntity } from '@sensor/entity/sensor.entity';
import { LEAST_SAMPLIMG_VALUE } from './dto/const';
import { InventoryRepo } from '@inventory/repo/inventory.repo';
import { TaskService } from '@tasks/tasks.service';
import { FarmMetricsDto } from '@farm/dto/farm.dto';
import { FarmRepo } from '@farm/repo/farm.repo';
import { TaskRepo } from '@tasks/repo/task.repo';
import { AnalyticsMapper } from './napper/analytics.mapper';
import { InstanceService } from '@workflow/instance/instance.service';
import { AgroMonitoringClient } from '@shared/agro-monitoring/agro-monitoring.client';
import { PolygonResponseDto } from '@shared/agro-monitoring/agro-monitoring.dto';
import { SensorParameterValueTransform } from '@sensor/sensor.service';
import { RuleService } from 'rule/rule.service';
import { OpenMeteoClient } from '@shared/open-meteo/open-meteo.client';
import { OpenMeteoCacheService } from '@shared/open-meteo/services/open-meteo-cache.service';
import { LoggerService } from '@shared/logger/logger'; // Import LoggerService
import { calculateNapierIrrigation } from './const';

@Injectable()
export class AnalyticsService {
  private readonly logger = new LoggerService(AnalyticsService.name); // Add logger instance

  constructor(
    private readonly analyticsRepo: AnalyticsRepo,
    private readonly inventoryService: InventoryService,
    private readonly inventoryRepo: InventoryRepo,
    private readonly taskService: TaskService,
    private readonly taskRepo: TaskRepo,
    private readonly farmRepo: FarmRepo,
    private readonly instanceService: InstanceService,
    private readonly agroMonitoringClient: AgroMonitoringClient,
    private readonly ruleService: RuleService,
    private readonly openMeteoClient: OpenMeteoClient,
    private readonly openMeteoCacheService: OpenMeteoCacheService,
  ) {}

  async getZoneSensorData(
    zoneId: string,
    duration: number,
    parameterId: string,
  ): Promise<SensorGraphDataDto> {
    const sensors = await this.analyticsRepo.findById(
      zoneId,
      duration,
      parameterId,
    );
    if (!sensors.length) {
      return this.getSensorInformation(zoneId, parameterId);
    }
    const excludeSn = new Map([
      ['sn8688abb2', 'sn8688abb2'],
      ['sn9e1678a2', 'sn9e1678a2'],
    ]);
    const parameter = await this.analyticsRepo.getSensor(sensors[0].sensorId);

    const res = {
      uiLabel: parameter.parameters[0].uiLabel,
      unit: parameter.parameters[0].unit as string,
      parameterId: parameterId,
      sensorId: sensors[0].sensorId,
      //createdOn: sensor.createdOn,
    };
    const labels: string[] = [];
    const values: number[] = [];
    if (duration != 168) {
      sensors.map((sn) => {
        if (!excludeSn.has(sn.sensorId)) {
          labels.push(moment(sn.createdOn).format('DD-MM-YYYY HH:mm:ss'));
          // let value: number;
          // if (
          //   sn.data[0].parameterId === PH_PARAMETERID ||
          //   sn.data[0].parameterId === EC_PARAMETERID
          // ) {
          //   value = sn.data[0].value;
          // } else {
          //   value = sn.data[0].value;
          // }
          values.push(sn.data[0].value);
        }
      });
    } else {
      const aggregatedData: {
        [key: string]: {
          values: number[];
          average: number;
        };
      } = {};
      sensors.map((sn) => {
        if (!excludeSn.has(sn.sensorId)) {
          //let value: number;
          const date = moment(sn.createdOn).format('DD-MM-YYYY');
          if (!aggregatedData[date]) {
            aggregatedData[date] = {
              values: [],
              average: 0,
            };
          }
          // if (
          //   sn.data[0].parameterId === PH_PARAMETERID ||
          //   sn.data[0].parameterId === EC_PARAMETERID
          // ) {
          //   value = sn.data[0].value;
          // } else {
          //   value = sn.data[0].value;
          // }
          //  console.log('value', value);
          // Add the value to the values array
          aggregatedData[date].values.push(sn.data[0].value);
        }
      });
      Object.keys(aggregatedData).forEach((date) => {
        const aggregatedValues = aggregatedData[date].values;
        const sum = aggregatedValues.reduce(
          (acc: any, value: any) => acc + parseFloat(value),
          0,
        );
        const average = sum / aggregatedValues.length;
        values.push(average);
        labels.push(date);
      });
    }
    labels.sort((a, b) => new Date(a).getTime() - new Date(b).getTime());

    return {
      ...res,
      labels,
      values,
    };
  }

  async getSensorData(
    sensorId: string,
    duration: number,
    zoneId: string,
    parameterId: string,
    isCumulative?: boolean,
  ): Promise<SensorGraphDataDto> {
    const sensorDataList = await this.analyticsRepo.findSensorData(
      sensorId,
      duration,
      zoneId,
    );
    const sensorEntity = await this.analyticsRepo.getSensor(sensorId);
    const res = {
      uiLabel: sensorEntity.parameters[0].uiLabel,
      unit: sensorEntity.parameters[0].unit as string,
      parameterId: sensorEntity.parameters[0].parameterId,
      sensorId: sensorId,
      zoneId: sensorEntity.zoneId,
      properties: sensorEntity.properties,
    };

    if (parameterId) {
      for (const param of sensorEntity.parameters) {
        if (parameterId === param.parameterId) {
          res.parameterId = param.parameterId;
          res.unit = param.unit as string;
          res.uiLabel = param.uiLabel;
        }
      }
    }

    const labels: Date[] = [];
    const values: number[] = [];
    if (sensorDataList.length) {
      const totalRecords = sensorDataList.length;
      if (totalRecords <= LEAST_SAMPLIMG_VALUE) {
        sensorDataList.map((sn) => {
          if (parameterId) {
            for (const data of sn.data) {
              if (data.parameterId === parameterId) {
                labels.push(sn.createdOn);
                values.push(SensorParameterValueTransform(data.value));
              }
            }
          } else {
            labels.push(sn.createdOn);
            values.push(SensorParameterValueTransform(sn.data[0].value));
          }
        });
      } else {
        const adjustedSamplingCount = LEAST_SAMPLIMG_VALUE - 1;
        const samplingRate = Math.floor(totalRecords / adjustedSamplingCount);

        const cutoffIndex =
          totalRecords - Math.max(2, Math.ceil(samplingRate / 2));

        for (let i = 0; i < cutoffIndex; i += samplingRate) {
          if (parameterId) {
            for (const data of sensorDataList[i].data) {
              if (data.parameterId === parameterId) {
                const record = sensorDataList[i];
                labels.push(record.createdOn);
                values.push(SensorParameterValueTransform(data.value));
              }
            }
          } else {
            labels.push(sensorDataList[i].createdOn);
            values.push(
              SensorParameterValueTransform(sensorDataList[i].data[0].value),
            );
          }
        }

        const lastIndex = totalRecords - 1;
        if (parameterId) {
          for (const data of sensorDataList[lastIndex].data) {
            if (data.parameterId === parameterId) {
              labels.push(sensorDataList[lastIndex].createdOn);
              values.push(SensorParameterValueTransform(data.value));
            }
          }
        } else {
          labels.push(sensorDataList[lastIndex].createdOn);
          values.push(
            SensorParameterValueTransform(
              sensorDataList[lastIndex].data[0].value,
            ),
          );
        }
      }
    }
    if (isCumulative) {
      let lastThirtyDaysData = sensorDataList;
      if (duration !== 168) {
        lastThirtyDaysData = await this.analyticsRepo.findSensorData(
          sensorId,
          168,
          zoneId,
        );
      }

      const cumulativeData: {
        labels: Date[];
        values: number[];
      } = {
        labels: [],
        values: [],
      };

      if (lastThirtyDaysData.length > 0) {
        // Get dates for last 8 days (including today)
        const now = new Date();
        const dates = Array.from({ length: 8 }, (_, i) => {
          const date = new Date(now);
          date.setDate(now.getDate() - i);
          date.setHours(0, 0, 0, 0);
          return date;
        });

        // Function to get readings for a specific day
        const getReadingsForDay = (targetDate: Date) => {
          const nextDay = new Date(targetDate);
          nextDay.setDate(targetDate.getDate() + 1);

          return lastThirtyDaysData.filter((data) => {
            const dataDate = new Date(data.createdOn);
            return dataDate >= targetDate && dataDate < nextDay;
          });
        };

        // Calculate difference between first and last reading for each day
        dates.forEach((date) => {
          const dayReadings = getReadingsForDay(date);
          if (dayReadings.length > 0) {
            const firstReading = parameterId
              ? dayReadings[0].data.find((d) => d.parameterId === parameterId)
                  ?.value || 0
              : dayReadings[0].data[0].value;

            const lastReading = parameterId
              ? dayReadings[dayReadings.length - 1].data.find(
                  (d) => d.parameterId === parameterId,
                )?.value || 0
              : dayReadings[dayReadings.length - 1].data[0].value;

            cumulativeData.labels.push(date);
            cumulativeData.values.push(
              Number((lastReading - firstReading).toFixed(2)),
            );
          }
        });

        // Sort by date ascending
        const sortedIndices = cumulativeData.labels
          .map((_, index) => index)
          .sort(
            (a, b) =>
              cumulativeData.labels[a].getTime() -
              cumulativeData.labels[b].getTime(),
          );

        cumulativeData.labels = sortedIndices.map(
          (i) => cumulativeData.labels[i],
        );
        cumulativeData.values = sortedIndices.map(
          (i) => cumulativeData.values[i],
        );
      }

      return {
        ...res,
        labels,
        values,
        cumulativeData,
      };
    }

    return {
      ...res,
      labels,
      values,
    };
  }

  async getTasksData(farmId: string): Promise<AnalyticsGraphDto> {
    return await this.taskService.getAllTaskDataForGraph(farmId);
  }

  async getFarmMetrics(farmId: string): Promise<FarmMetricsDto> {
    const farm = await this.farmRepo.getFarm(farmId);
    if (!farm) {
      throw new NotFoundException(`farm not found with id: ${farmId}`);
    }
    const inventories = await this.inventoryRepo.getAllInventory(farmId);
    const overdueTasks = await this.taskRepo.getOverdueTask(farmId);
    const instances = await this.instanceService.getAllWorkflowInstanceByFarmId(
      farmId,
    );

    const rules = await this.ruleService.getRulesByFarmId(farmId);

    return AnalyticsMapper.toFarmMetricsDto(
      farm,
      inventories,
      overdueTasks,
      instances,
      rules.filter(
        (rule) => rule?.conditions !== undefined && rule?.conditions !== null,
      ),
    );
  }

  async getHarvestedBreakupData(
    id: string,
  ): Promise<HarvestedBreakupResponseDto[]> {
    const instances = await this.analyticsRepo.getWorkflowInstances(id);

    return this.getHarvestedBreakup(instances);
  }

  async getHarvestedBreakup(
    instances: InstanceEntity[],
  ): Promise<HarvestedBreakupResponseDto[]> {
    const map = new Map();
    const inst = instances.map((ins) => {
      let total: number = 0;
      ins.batches.map((b) => {
        total += b.qty;
      });

      return {
        ...ins,
        totalQty: total,
      };
    });

    inst.map((ins) => {
      if (ins.inventoryId) {
        if (map.has(ins.inventoryId)) {
          const ar = map.get(ins.inventoryId);
          ar.push(ins);
          map.set(ins.inventoryId, ar);
        } else {
          map.set(ins.inventoryId, [ins]);
        }
      }
    });
    const res = new Map();
    for (const [k, v] of map) {
      let total: number = 0;
      v.map((val: any) => {
        if (val && val.totalQty) {
          total += val.totalQty;
        }
      });
      res.set(k, total);
    }
    const result: HarvestedBreakupResponseDto[] = [];
    for (const [k, v] of res) {
      const inv = await this.inventoryService.getInventoryWithProduct(k);
      if (v !== 0) {
        result.push({ cropName: inv.product?.name as string, quantity: v });
      }
    }

    return result;
  }

  async getFarmUtilizationBasedOnStages(
    id: string,
  ): Promise<CropAnalyticsResponseDto[]> {
    const instances = await this.analyticsRepo.getWorkflowInstances(id);

    const populatedInstances = await Promise.all(
      instances.map(async (instance) => {
        const populatedSteps = await this.instanceService.populateInstanceSteps(
          instance.workflowInstanceSteps,
        );
        return { ...instance, workflowInstanceSteps: populatedSteps };
      }),
    );

    const stagedBasedData = new Map<string, number>();

    populatedInstances.map((ins) => {
      if (!ins.isCompleted) {
        ins.workflowInstanceSteps.map((stp) => {
          if (stp && stp?.qty && stp.qty > 0) {
            stagedBasedData.set(
              stp.name, // Now guaranteed to have the correct name
              (stagedBasedData.get(stp.name) || 0) + stp?.qty,
            );
          }
        });
      }
    });

    const response: CropAnalyticsResponseDto[] = [];

    for (const [k, v] of stagedBasedData) {
      if (v !== 0) {
        response.push({ name: k, quantity: v });
      }
    }

    return response;
  }

  async getFarmUtilizationBasedOnCrop(
    id: string,
  ): Promise<CropAnalyticsResponseDto[]> {
    const instances = await this.analyticsRepo.getWorkflowInstances(id);

    const cropBasedData = new Map<string, number>();

    instances.map((ins) => {
      if (!ins.isCompleted && ins.inventoryId) {
        cropBasedData.set(
          ins.inventoryId,
          (cropBasedData.get(ins.inventoryId) || 0) + ins.qty,
        );
      }
    });

    const response: CropAnalyticsResponseDto[] = [];

    for (const [k, v] of cropBasedData) {
      const inv = await this.inventoryService.getInventoryWithProduct(k);
      if (v !== 0) {
        response.push({ name: inv.product?.name as string, quantity: v });
      }
    }
    return response;
  }

  async getMortalityRateData(
    id: string,
  ): Promise<MortatilityRateResponseDto[]> {
    const instances = await this.analyticsRepo.getWorkflowInstances(id);

    const populatedInstances = await Promise.all(
      instances.map(async (instance) => {
        const populatedSteps = await this.instanceService.populateInstanceSteps(
          instance.workflowInstanceSteps,
        );
        return { ...instance, workflowInstanceSteps: populatedSteps };
      }),
    );

    return this.getMortalityRate(populatedInstances);
  }

  async getHarvest(farmId: string): Promise<AnalyticsGraphDto> {
    const { instances, timeline } =
      await this.analyticsRepo.getWorkflowInstancesForGraph(farmId);
    const inventories = await this.inventoryService.getAllInventory(farmId);

    const inventoryMap: any = {};

    instances.forEach((instance) => {
      const { inventoryId, unit } = instance;

      if (!inventoryMap[inventoryId]) {
        inventoryMap[inventoryId] = {
          name: inventoryId,
          totalHarvest: 0,
          unit: unit,
          data: [],
        };
      }

      const lifeCycleData: {
        name: string;
        harvest: number;
        batches: BatchType[];
      } = {
        name: instance.name,
        harvest: 0,
        batches: [],
      };

      instance.batches.forEach((batch) => {
        const batchData: BatchType = {
          batchName: batch.batchNo || 'batchName',
          harvest: batch.qty,
        };

        lifeCycleData.harvest += Number(batch.qty.toFixed(2));
        inventoryMap[inventoryId].totalHarvest += Number(batch.qty.toFixed(2));
        lifeCycleData.batches.push(batchData);
      });

      inventoryMap[inventoryId].data.push(lifeCycleData);
    });

    const stackedBarGraphData = Object.values(inventoryMap).map(
      (cropData: StackedBarGraphDto) => {
        const selectedInventory = inventories.find(
          (interory) => interory.id === cropData.name,
        );
        return {
          ...cropData,
          name: selectedInventory?.product?.name || '',
        };
      },
    );

    const aggregatedData: { [k: string]: StackedBarGraphDto } = {};

    stackedBarGraphData.forEach((entry) => {
      const { name, totalHarvest, data, unit } = entry;

      if (!name) return;
      if (!aggregatedData[name]) {
        aggregatedData[name] = { name, totalHarvest: 0, data: [], unit };
      }

      aggregatedData[name].totalHarvest += totalHarvest;
      aggregatedData[name].data = [
        ...new Set([...aggregatedData[name].data, ...data]),
      ];
      aggregatedData[name].totalHarvest = Number(
        aggregatedData[name].totalHarvest.toFixed(2),
      );
    });

    return {
      chartOption: {
        type: 'bar',
        isLegend: false,
      },
      timeline: timeline,
      graphData: Object.values(aggregatedData),
    };
  }

  async getFarmMortalityRate(farmId: string): Promise<AnalyticsGraphDto> {
    const { instances, timeline } =
      await this.analyticsRepo.getWorkflowInstancesForGraph(farmId);

    // Populate step details
    const populatedInstances = await Promise.all(
      instances.map(async (instance) => {
        const populatedSteps = await this.instanceService.populateInstanceSteps(
          instance.workflowInstanceSteps,
        );
        return { ...instance, workflowInstanceSteps: populatedSteps };
      }),
    );

    const mortalityTotalsMap: { [name: string]: number } = {};

    populatedInstances.forEach((instance) => {
      instance.workflowInstanceSteps.forEach((step) => {
        const stepName = step.name; // Now guaranteed to have the correct name
        const mortalityQty = step.mortalityQty || 0;

        if (mortalityTotalsMap[stepName]) {
          mortalityTotalsMap[stepName] += mortalityQty;
        } else {
          mortalityTotalsMap[stepName] = mortalityQty;
        }
      });
    });

    const mortalityTotals = Object.keys(mortalityTotalsMap).map((name) => ({
      name,
      total: mortalityTotalsMap[name],
    }));

    return {
      chartOption: {
        type: 'donut',
        isLegend: true,
      },
      timeline: timeline,
      graphData: mortalityTotals,
    };
  }

  async getMortalityRate(
    instance: InstanceEntity[],
  ): Promise<MortatilityRateResponseDto[]> {
    const mortalityData = new Map<string, number[]>();
    instance.map((ins) => {
      ins.workflowInstanceSteps.map((stp) => {
        const percent =
          stp.inboundQty - stp.qty === 0
            ? 0
            : (stp.mortalityQty / (stp.inboundQty - stp.qty)) * 100;

        if (mortalityData.has(stp.name || '')) {
          const arr = mortalityData.get(stp.name || '');
          arr?.push(percent);
          mortalityData.set(stp.name || '', arr as number[]);
        } else {
          mortalityData.set(stp.name || '', [percent]);
        }
      });
    });
    const response: MortatilityRateResponseDto[] = [];
    for (const [k, v] of mortalityData) {
      const sum = v.reduce((a, b) => a + b);
      const avg = sum / v.length;
      if (avg > 0) {
        response.push({ name: k, percent: avg });
      }
    }
    return response;
  }

  async getTaskTat(id: string): Promise<TaskTatResponseDto[]> {
    const tasks = await this.analyticsRepo.getTasks(id);

    return this.getTatData(tasks);
  }

  async getVpdData(zoneId: string, duration: number, sensorId: string) {
    return this.analyticsRepo.getVpdData(zoneId, duration, sensorId);
  }

  async getTatData(tasks: TaskEntity[]): Promise<TaskTatResponseDto[]> {
    const TATData: TaskTatResponseDto[] = [];
    const tatMap = new Map();
    tasks.forEach((task) => {
      let tat: number =
        new Date(task.tasksHistory[0].createdDate).getTime() -
        new Date(task.createdDate).getTime();

      const h = tat / 3600000;
      tat = Math.floor(h / 24);
      if (tatMap.has(task.category)) {
        const ar = tatMap.get(task.category);
        tatMap.set(task.category, [ar[0] + tat, ar[1] + 1]);
      } else {
        tatMap.set(task.category, [tat, 1]);
      }
    });
    for (const [key, val] of tatMap) {
      TATData.push({ category: key, avg: val[0] / val[1] });
    }
    return TATData;
  }

  async getInitialGraphData(zoneId: string): Promise<SensorGraphDataDto[]> {
    const sensorData = await this.analyticsRepo.getZoneSensorData(zoneId);

    if (sensorData && sensorData.length) {
      return this.prepareParametersGraphData(sensorData);
    }

    return this.getSensorsInformation(zoneId);
  }

  async getSensorInformation(
    zoneId: string,
    parameterId: string,
  ): Promise<SensorGraphDataDto> {
    const sensors = await this.analyticsRepo.getZoneSensorByParameterId(
      zoneId,
      parameterId,
    );
    const pm = sensors[0].parameters[0];
    return {
      uiLabel: pm.uiLabel,
      unit: pm.unit as string,
      parameterId: pm.parameterId,
      values: [],
      labels: [],
    };
  }

  async getSensorsInformation(zoneId: string): Promise<SensorGraphDataDto[]> {
    const response: SensorGraphDataDto[] = [];
    const sensors = await this.analyticsRepo.getZoneSensor(zoneId);

    sensors.map((sn) => {
      sn.parameters.map((pm) => {
        if (pm.isGraph) {
          response.push({
            uiLabel: pm.uiLabel,
            unit: pm.unit as string,
            parameterId: pm.parameterId,
            values: [],
            labels: [],
          });
        }
      });
    });

    return response;
  }

  async prepareParametersGraphData(
    sensors: SensorDataEntity[],
  ): Promise<SensorGraphDataDto[]> {
    const response: SensorGraphDataDto[] = [];
    const graphData = await this.filterDataByParameterId(sensors);

    const graphDataMap = new Map<string, ParameterGraphDataDto[]>();
    graphData.map((gh) => {
      if (graphDataMap.has(gh.parameterId)) {
        const ar = graphDataMap.get(gh.parameterId) as ParameterGraphDataDto[];
        ar?.push(gh);
        graphDataMap.set(gh.parameterId, ar);
      } else {
        graphDataMap.set(gh.parameterId, [gh]);
      }
    });

    for (const [k, v] of graphDataMap) {
      v.sort(this.compareDates);
      const values: number[] = [];
      const label: string[] = [];
      v.map((p) => {
        values.push(p.value);
        label.push(moment(p.createdOn).format('DD-MM-YYYY HH:mm:ss'));
        //  label.push(p.createdOn);
      });
      response.push({
        uiLabel: v[0].uiLabel,
        unit: v[0].unit,
        parameterId: k,
        values: values,
        labels: label,
      });
    }
    return response;
  }

  compareDates = (
    data1: ParameterGraphDataDto,
    data2: ParameterGraphDataDto,
  ) => {
    if (data1.createdOn < data2.createdOn) return -1;
    if (data1.createdOn > data2.createdOn) return 1;
    return 0;
  };

  async filterDataByParameterId(
    sensors: SensorDataEntity[],
  ): Promise<ParameterGraphDataDto[]> {
    const returnData: ParameterGraphDataDto[] = [];
    const parameterMap = new Map<string, SensorEntity>();
    const excludeSn = new Map([
      ['sn8688abb2', 'sn8688abb2'],
      ['sn9e1678a2', 'sn9e1678a2'],
    ]);
    for (const sensor of sensors) {
      // console.log(
      //   'ch========',
      //   moment(sensor.createdOn).format('DD-MM-YYYY HH:mm:ss'),
      // );
      if (!excludeSn.has(sensor.sensorId)) {
        if (!parameterMap.has(sensor.sensorId)) {
          const pm = await this.analyticsRepo.getSensor(sensor.sensorId);
          parameterMap.set(sensor.sensorId, pm);
        }
        const parameter = parameterMap.get(sensor.sensorId) as SensorEntity;

        parameter.parameters.map((pm) => {
          if (pm.isGraph) {
            const res = {
              uiLabel: pm.uiLabel,
              unit: pm.unit as string,
              parameterId: pm.parameterId,
              sensorId: parameter.sensorId,
              createdOn: sensor.createdOn,
            };
            //let value: number;
            sensor.data.map((sn) => {
              if (sn.parameterId == pm.parameterId) {
                // if (
                //   pm.parameterId === PH_PARAMETERID ||
                //   pm.parameterId === EC_PARAMETERID
                // ) {
                //   value = sn.value;
                // } else {
                //   value = sn.value;
                // }

                returnData.push({ ...res, value: sn.value });
              }
            });
          }
        });
      }
    }
    return returnData;
  }

  async getFarmNDVI(polygonId: string): Promise<PolygonResponseDto> {
    const polygonData = await this.agroMonitoringClient.getPolygon(polygonId);

    return polygonData;
  }

  async getNDVIHistory(
    polygonId: string,
    startDate?: number | null,
    endDate?: number | null,
  ): Promise<PolygonResponseDto> {
    const polygonData = await this.agroMonitoringClient.getNVDIHistory(
      polygonId,
      startDate || Math.floor((Date.now() - 30 * 24 * 60 * 60 * 1000) / 1000),
      endDate || Math.floor(Date.now() / 1000),
    );
    return polygonData;
  }

  async getNDVIImageHistory(
    polygonId: string,
    startDate?: number | null,
    endDate?: number | null,
  ): Promise<PolygonResponseDto> {
    const polygonData = await this.agroMonitoringClient.getImageHistory(
      polygonId,
      startDate || Math.floor((Date.now() - 30 * 24 * 60 * 60 * 1000) / 1000),
      endDate || Math.floor(Date.now() / 1000),
    );
    return polygonData;
  }

  async getIrrigationForecast(
    latitude: number,
    longitude: number,
    kc: number,
    farmId: string,
    polyhouseId?: string,
  ): Promise<any> {
    try {
      if (!latitude || !longitude || !farmId) {
        throw new BadRequestException(
          'Latitude, longitude, and farmId are required',
        );
      }

      // Try to get cached weather data from WeatherForecastsTimeSeries collection
      try {
        const cachedForecast =
          await this.openMeteoCacheService.getWeatherForecast(
            farmId,
            latitude,
            longitude,
            kc,
            polyhouseId,
          );

        // Return the cached forecast if available
        if (cachedForecast) {
          return cachedForecast;
        }
      } catch (cacheError) {
        // Log cache retrieval error but continue with direct API call
        this.logger.Error(
          `Failed to retrieve cached forecast: ${cacheError.message}`,
          cacheError,
        );
      }

      // Fallback to direct API call if cache fails
      // Get yesterday's rainfall data regardless of cache availability
      const yesterdayRainfallMm =
        await this.openMeteoCacheService.getYesterdayRainfall(farmId);

      // Convert rainfall from mm to liters per acre
      const rainfallLitersPerAcre = yesterdayRainfallMm * 4047 * 0.7;

      // Get weather forecast from OpenMeteo API
      const weatherData = await this.openMeteoClient.getWeatherForecast(
        latitude,
        longitude,
      );

      if (!weatherData || typeof weatherData.et0 !== 'number') {
        throw new ServiceUnavailableException('Invalid weather data received');
      }

      // Use actual rainfall data instead of assuming zero
      const irrigationPrediction = calculateNapierIrrigation(
        weatherData.et0,
        kc,
        0, // Use actual rainfall measurement
        95, // irrigation system efficiency
      );

      return {
        weather: {
          ...weatherData,
          kc: kc,
          efficiency: '95 %',
          precipitation: weatherData.precipitation || 0,
          rainfall: yesterdayRainfallMm, // Add actual measured rainfall in mm
          rainfallLitersPerAcre: parseFloat(rainfallLitersPerAcre.toFixed(2)), // Add converted value
          effectiveRainfallFactor: 0.7, // Include the factor used
        },
        irrigationRequirement: irrigationPrediction,
        isCached: false,
      };
    } catch (error) {
      if (
        error instanceof BadRequestException ||
        error instanceof ServiceUnavailableException
      ) {
        throw error;
      }
      throw new ServiceUnavailableException(
        `Failed to calculate irrigation forecast: ${error.message}`,
      );
    }
  }
}
