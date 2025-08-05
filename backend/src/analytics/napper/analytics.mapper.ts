import { SensorDataEntity } from '@sensor/entity/sensor-data.entity';
import { SensorDataResponseDto } from '@analytics/dto/analytics.dto';
import { FarmMetricsDto } from '@farm/dto/farm.dto';
import { FarmEntity } from '@farm/entity/farm.entity';
import { InventoryEntity } from '@inventory/entity/inventory.entity';
import { TaskEntity } from '@tasks/entity/task.entity';
import { ExtendedInstanceDto } from '@workflow/entity/instance.entity';
import { FarmMapper } from '@farm/mapper/farm.mapper';
import { RuleDocument } from 'rule/entity/rule.entity';

export class AnalyticsMapper {
  static toSensorDataResponse(
    sensorData: SensorDataEntity,
  ): SensorDataResponseDto {
    return {
      ...sensorData,
    };
  }

  static toFarmMetricsDto(
    farm: FarmEntity,
    inventories: InventoryEntity[],
    overdueTasks: TaskEntity[],
    instances: ExtendedInstanceDto[],
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    rules: RuleDocument[],
  ): FarmMetricsDto {
    const polyhousesEntity = FarmMapper.toPolyhouseDto(
      farm.polyhouses,
      instances,
    );

    let nurseryCount = 0;
    let zoneCount = 0;
    let totalPolyhouseUtilisation = 0;

    polyhousesEntity.forEach((polyhouse) => {
      const utilisation = polyhouse.polyhouseUtilisation
        ? parseFloat(polyhouse.polyhouseUtilisation.replace('%', '').trim())
        : 0;
      totalPolyhouseUtilisation = totalPolyhouseUtilisation + utilisation;
    });

    farm.polyhouses.forEach((polyhouse) => {
      nurseryCount += polyhouse.nurseries.length;
      zoneCount += polyhouse.zones.length;
    });

    let totalInventory = 0;
    let totalInventoryUsed = 0;

    inventories.forEach((inventory) => {
      totalInventoryUsed =
        totalInventoryUsed + inventory.used + inventory.wastage;
      totalInventory =
        totalInventory +
        inventory.quantity +
        inventory.used +
        inventory.wastage;
    });

    const farmUtilization =
      totalPolyhouseUtilisation !== 0 && polyhousesEntity.length !== 0
        ? (totalPolyhouseUtilisation / polyhousesEntity.length).toFixed(2)
        : '0';

    return {
      polyhouses: farm.polyhouses.length,
      reservoirs: farm.reservoirs.length,
      nurseries: nurseryCount,
      zones: zoneCount,
      farmUtilization: `${farmUtilization} %`,
      availableInventory:
        totalInventory === 0
          ? '0 %'
          : `${(
              ((totalInventory - totalInventoryUsed) / totalInventory) *
              100
            ).toFixed(2)} %`,
      overdueTasks: overdueTasks.length,
      alarms: 0,
    };
  }
}
