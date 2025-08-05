import { ReqUser } from '@auth/dto/login.auth.dto';
import {
  CreateDeviceDto,
  CreateFarmDto,
  CreateGerminationDto,
  CreateGrowingAreaDto,
  CreateNurseryDto,
  CreatePolyhouseDto,
  CreateReservoirDto,
  CreateZoneDto,
  NurseryDto,
  UpdateFarmDto,
  UpdateNurseryDto,
  UpdatePolyhouseDto,
  UpdateReservoirDto,
  UpdateZoneDto,
  ZoneDto,
} from '@farm/dto/farm.dto';
import {
  CreateFarmEntity,
  FarmEntity,
  NurseryEntity,
  PolyhouseEntity,
  ReservoirEntity,
  UpdateFarmEntity,
  ZoneEntity,
} from '@farm/entity/farm.entity';
import { generateUniqueId } from '@shared/utils/utils';
import {
  DEFAULT_DEVICE_DESCRIPTION,
  SYSTEM_GENERATED_DEVICE,
} from '../utils/const';
import { ExtendedInstanceDto } from '@workflow/entity/instance.entity';
import { RUNNING } from '@shared/utils/constants';

export class FarmMapper {
  static toCreateFarm(farm: CreateFarmDto, user: ReqUser): CreateFarmEntity {
    if (farm.reservoirs && farm.reservoirs.length) {
      const reservoirs = farm.reservoirs.map((reservoir) => {
        return {
          ...reservoir,
          reservoirId: generateUniqueId('re'),
          createdBy: user.idUser,
          createdDate: new Date(),
          updatedBy: user.idUser,
          updatedDate: new Date(),
        } as ReservoirEntity;
      });
      farm = {
        ...farm,
        reservoirs,
      };
    }
    return {
      ...farm,
      farmId: generateUniqueId('fm'),
      organisationId: user.organisationId,
      createdBy: user.idUser,
      createdDate: new Date(),
      updatedBy: user.idUser,
      updatedDate: new Date(),
      reservoirs: farm.reservoirs?.map((reservoir) => ({
        ...reservoir,
        reservoirId: generateUniqueId('re'),
        createdBy: user.idUser,
        createdDate: new Date(),
        updatedBy: user.idUser,
        updatedDate: new Date(),
      })) as ReservoirEntity[],
    } as CreateFarmEntity;
  }

  static toUpdateFarm(farm: UpdateFarmDto, user: ReqUser): UpdateFarmEntity {
    return {
      ...farm,
      updatedBy: user.idUser,
      updatedDate: new Date(),
    } as UpdateFarmEntity;
  }

  static toFarmResponse(farm: FarmEntity) {
    return {
      ...farm,
    };
  }

  static toCreateReservoir(reservoir: CreateReservoirDto, customerId: string) {
    return {
      ...reservoir,
      reservoirId: generateUniqueId('re'),
      createdBy: customerId,
      createdDate: new Date(),
      updatedBy: customerId,
      updatedDate: new Date(),
    };
  }

  static toUpdateReservoir(reservoir: UpdateReservoirDto, customerId: string) {
    return {
      ...reservoir,
      updatedBy: customerId,
      updatedDate: new Date(),
    };
  }

  static toPolyhouseEntity(
    polyhouses: CreatePolyhouseDto[],
    customerId: string,
  ): PolyhouseEntity[] {
    const polyhouseEntities = polyhouses.map((polyhouse) => {
      const tmpPolyhouse = {
        ...polyhouse,
        polyhouseId: generateUniqueId('pl'),
        createdBy: customerId,
        createdDate: new Date(),
        updatedBy: customerId,
        updatedDate: new Date(),
      };
      if (polyhouse.zones && polyhouse.zones.length) {
        const zones = polyhouse.zones.map((zone) => {
          return {
            ...zone,
            zoneId: generateUniqueId('zn'),
            createdBy: customerId,
            createdDate: new Date(),
            updatedBy: customerId,
            updatedDate: new Date(),
          } as ZoneDto;
        });
        tmpPolyhouse.zones = zones;
      }

      if (polyhouse.nurseries && polyhouse.nurseries.length) {
        const nurseries = polyhouse.nurseries.map((nursery) => {
          return {
            ...nursery,
            nurseryId: generateUniqueId('nu'),
            createdBy: customerId,
            createdDate: new Date(),
            updatedBy: customerId,
            updatedDate: new Date(),
          } as NurseryDto;
        });
        tmpPolyhouse.nurseries = nurseries;
      }

      return tmpPolyhouse as PolyhouseEntity;
    });

    return polyhouseEntities;
  }

  static toNurseryEntityDto(
    nurseries: NurseryEntity[],
    instances: ExtendedInstanceDto[],
    polyhouseId: string,
  ): NurseryEntity[] {
    const activeLifeCycles = instances.filter(
      (instance) =>
        instance.polyhouseId === polyhouseId && instance.status === RUNNING,
    );

    return nurseries.map((nursery) => {
      const nurseryActiveLifeCycleId: string[] = [];
      let plantCount = 0;
      activeLifeCycles.forEach((activeLifeCycle) => {
        activeLifeCycle.workflowInstanceSteps.forEach((step) => {
          const utilisedNursery = step.nurseries?.find(
            (stepZone) => stepZone.nurseryId === nursery.nurseryId,
          );
          if (utilisedNursery) {
            plantCount = plantCount + (utilisedNursery?.qty || 0);
            if (
              !nurseryActiveLifeCycleId.includes(
                activeLifeCycle.workflowInstanceId,
              )
            )
              nurseryActiveLifeCycleId.push(activeLifeCycle.workflowInstanceId);
          }
        });
      });
      return {
        ...nursery,
        activeLifeCycles: nurseryActiveLifeCycleId.length,
        plantCount: plantCount,
      };
    });
  }

  static toZoneEntityDto(
    zones: ZoneEntity[],
    instances: ExtendedInstanceDto[],
    polyhouseId: string,
  ): ZoneEntity[] {
    const activeLifeCycles = instances.filter(
      (instance) =>
        instance.polyhouseId === polyhouseId && instance.status === RUNNING,
    );
    return zones.map((zone) => {
      let plantsInLifecycle = 0;
      const zoneActiveLifeCyclesId: string[] = [];
      activeLifeCycles.forEach((activeLifeCycle) => {
        activeLifeCycle.workflowInstanceSteps.forEach((step) => {
          if (step.name !== 'Germination' && step.name !== 'Nursery') {
            const utilisedZone = step.zones?.find(
              (stepZone) => stepZone.zoneId === zone.zoneId,
            );
            if (utilisedZone) {
              plantsInLifecycle = plantsInLifecycle + (utilisedZone?.qty || 0);

              if (
                !zoneActiveLifeCyclesId.includes(
                  activeLifeCycle.workflowInstanceId,
                )
              )
                zoneActiveLifeCyclesId.push(activeLifeCycle.workflowInstanceId);
            }
          }
        });
      });

      const utilisation =
        (plantsInLifecycle /
          (zone.growingArea.rowCount * zone.growingArea.plantCountPerRow)) *
        100;
      return {
        ...zone,
        zoneUtilisation: `${
          utilisation === 0 ? '0' : utilisation.toFixed(2)
        } %`,
        activeLifeCycles: zoneActiveLifeCyclesId.length,
      };
    });
  }

  static toPolyhouseDto(
    polyhouses: PolyhouseEntity[],
    instances: ExtendedInstanceDto[],
  ): PolyhouseEntity[] {
    return polyhouses.map((polyhouse) => {
      const activeLifeCycles = instances.filter(
        (instance) =>
          instance.polyhouseId === polyhouse.polyhouseId &&
          instance.status === RUNNING,
      );

      let plantCapacity = 0;
      let lifeCyclePlant = 0;
      polyhouse?.zones.forEach((zone) => {
        plantCapacity =
          plantCapacity +
          zone.growingArea.rowCount * zone.growingArea.plantCountPerRow;
      });

      const updatedZones = polyhouse.zones.map((zone) => {
        let plantsInLifecycle = 0;
        const zoneActiveLifeCyclesId: string[] = [];
        activeLifeCycles.forEach((activeLifeCycle) => {
          activeLifeCycle.workflowInstanceSteps.forEach((step) => {
            if (step.name !== 'Germination' && step.name !== 'Nursery') {
              const utilisedZone = step.zones?.find(
                (stepZone) => stepZone.zoneId === zone.zoneId,
              );
              if (utilisedZone) {
                plantsInLifecycle =
                  plantsInLifecycle + (utilisedZone?.qty || 0);

                if (
                  !zoneActiveLifeCyclesId.includes(
                    activeLifeCycle.workflowInstanceId,
                  )
                )
                  zoneActiveLifeCyclesId.push(
                    activeLifeCycle.workflowInstanceId,
                  );
              }
            }
          });
        });

        const utilisation =
          (plantsInLifecycle /
            (zone.growingArea.rowCount * zone.growingArea.plantCountPerRow)) *
          100;
        return {
          ...zone,
          zoneUtilisation: `${
            utilisation === 0 ? '0' : utilisation.toFixed(2)
          } %`,
          activeLifeCycles: zoneActiveLifeCyclesId.length,
        };
      });

      const updatedNurseries = polyhouse.nurseries.map((nursery) => {
        let plantCount = 0;
        const nurseryActiveLifeCycleId: string[] = [];
        activeLifeCycles.forEach((activeLifeCycle) => {
          activeLifeCycle.workflowInstanceSteps.forEach((step) => {
            const utilisedNursery = step.nurseries?.find(
              (stepZone) => stepZone.nurseryId === nursery.nurseryId,
            );
            if (utilisedNursery) {
              plantCount = plantCount + (utilisedNursery?.qty || 0);
              if (
                !nurseryActiveLifeCycleId.includes(
                  activeLifeCycle.workflowInstanceId,
                )
              )
                nurseryActiveLifeCycleId.push(
                  activeLifeCycle.workflowInstanceId,
                );
            }
          });
        });
        return {
          ...nursery,
          activeLifeCycles: nurseryActiveLifeCycleId.length,
          plantCount: plantCount,
        };
      });

      activeLifeCycles.forEach((activeLifeCycle) => {
        activeLifeCycle.workflowInstanceSteps.forEach((step) => {
          if (step.name !== 'Germination' && step.name !== 'Nursery') {
            lifeCyclePlant = lifeCyclePlant + step.qty;
          }
        });
      });

      return {
        ...polyhouse,
        zones: updatedZones,
        nurseries: updatedNurseries,
        activeLifeCycles: activeLifeCycles.length,
        plantCapacity: plantCapacity,
        polyhouseUtilisation:
          plantCapacity === 0
            ? '0 %'
            : `${((lifeCyclePlant / plantCapacity) * 100).toFixed(2)} %`,
      };
    });
  }

  static toUpdatePolyhouseEntity(
    polyhouse: UpdatePolyhouseDto,
    customerId: string,
  ) {
    return {
      ...polyhouse,
      updatedBy: customerId,
      updatedDate: new Date(),
    };
  }

  static toZoneEntity(zone: CreateZoneDto, customerId: string) {
    return {
      ...zone,
      zoneId: generateUniqueId('zn'),
      createdBy: customerId,
      createdDate: new Date(),
      updatedBy: customerId,
      updatedDate: new Date(),
    };
  }

  static toUpdateZone(zone: UpdateZoneDto, customerId: string) {
    return {
      ...zone,
      updatedBy: customerId,
      updatedDate: new Date(),
    };
  }

  static toNurseryEntity(nursery: CreateNurseryDto, customerId: string) {
    return {
      ...nursery,
      nurseryId: generateUniqueId('nu'),
      createdBy: customerId,
      createdDate: new Date(),
      updatedBy: customerId,
      updatedDate: new Date(),
    };
  }

  static toUpdateNursery(nursery: UpdateNurseryDto, customerId: string) {
    return {
      ...nursery,
      updatedBy: customerId,
      updatedDate: new Date(),
    };
  }

  static toGrowingAreaEntity(growingArea: CreateGrowingAreaDto) {
    return {
      ...growingArea,
      growingAreaId: generateUniqueId('ga'),
    };
  }

  static toGerminationEntity(germination: CreateGerminationDto) {
    return {
      ...germination,
      germinationId: generateUniqueId('ge'),
    };
  }

  static toDeviceEntity(device: CreateDeviceDto) {
    return {
      ...device,
      deviceId: generateUniqueId('dv'),
    };
  }

  static toDefaultDeviceEntity() {
    return {
      deviceId: generateUniqueId('dv'),
      name: SYSTEM_GENERATED_DEVICE,
      description: DEFAULT_DEVICE_DESCRIPTION,
    };
  }

  static fromPolyhouseToAreaIdsInPolyhouse(
    polyhouse: PolyhouseEntity,
  ): string[] {
    const areaIds = [];
    polyhouse.zones.forEach((zone) => {
      areaIds.push(zone.zoneId);
    });
    polyhouse.nurseries.forEach((nursery) => {
      areaIds.push(nursery.nurseryId);
    });

    areaIds.push(polyhouse.polyhouseId);
    return areaIds;
  }
}
