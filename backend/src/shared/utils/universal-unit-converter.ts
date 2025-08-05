import { Injectable } from '@nestjs/common';
import { ZoneRepository } from '../../farm/repo/zone.repo';
import { NurseryRepository } from '../../farm/repo/nursery.repo';
import { FarmRepo } from '../../farm/repo/farm.repo';
import { PolyhouseRepository } from '../../farm/repo/polyhouse.repo';
import { PropertiesDto } from '../../farm/dto/farm.dto';

export interface ConversionData {
  fromUnit: string;
  toUnit: string;
  formula: string;
  defaultParameters?: {
    bulkDensity?: number;
    depth?: number;
  };
}

export interface SensorEntityForConversion {
  properties?: {
    depth?: number | string;
  };
  zoneId: string;
  farmId?: string;
  polyhouseId?: string;
}

export interface ZonePropertiesForConversion
  extends Pick<PropertiesDto, 'soilDensity'> {}

// Repository interfaces for fetching zone data
export interface FarmRepositoryInterface {
  getFarm(farmId: string): Promise<any>;
}

export interface ZoneRepositoryInterface {
  findUnique(farmId: string, polyhouseId: string, zoneId: string): Promise<any>;
}

export interface NurseryRepositoryInterface {
  findUnique(
    farmId: string,
    polyhouseId: string,
    nurseryId: string,
  ): Promise<any>;
}

export interface PolyhouseRepositoryInterface {
  findUnique(farmId: string, polyhouseId: string): Promise<any>;
}

export interface RepositoryContainer {
  farmRepo?: FarmRepositoryInterface;
  zoneRepo?: ZoneRepositoryInterface;
  nurseryRepo?: NurseryRepositoryInterface;
  polyhouseRepo?: PolyhouseRepositoryInterface;
}

/**
 * Simple Universal Unit Converter
 * Uses switch cases for different conversion types
 */
@Injectable()
export class UniversalUnitConverter {
  constructor(
    private readonly zoneRepo: ZoneRepository,
    private readonly nurseryRepo: NurseryRepository,
    private readonly polyhouseRepo: PolyhouseRepository,
    private readonly farmRepo: FarmRepo,
  ) {}

  /**
   * Main conversion function with switch cases for different conversion types
   * @param value - The value to convert
   * @param conversionData - Contains fromUnit, toUnit, and formula
   * @param sensorEntity - Sensor entity containing properties and zoneId
   * @param zoneProperties - Zone properties containing soilDensity (optional)
   * @returns The converted value
   */
  async convert(
    value: number,
    conversionData: ConversionData,
    sensorEntity: SensorEntityForConversion,
    organisationId: string, // Add this parameter
  ): Promise<number> {
    const { fromUnit, toUnit, formula } = conversionData;

    // Determine conversion type based on units
    const conversionKey = `${fromUnit}_to_${toUnit}`;

    switch (conversionKey) {
      case 'mg/kg_to_kg/hectare':
      case 'mg/kg_to_kg/ha':
        return await this.convertMgKgToKgHectare(
          value,
          formula,
          sensorEntity,
          undefined,
          conversionData,
          organisationId, // Pass it down
        );

      default:
        // Simple conversion without additional parameters
        return this.simpleConvert(value, formula);
    }
  }
  /**
   * Convert mg/kg to kg/hectare (requires soil density and depth)
   */
  private async convertMgKgToKgHectare(
    value: number,
    formula: string,
    sensorEntity?: SensorEntityForConversion,
    zoneProperties?: ZonePropertiesForConversion,
    conversionData?: ConversionData,
    organisationId?: string, // Add this parameter
  ): Promise<number> {
    // Get depth from sensor properties or default
    const depth = this.getDepth(sensorEntity, conversionData);

    // Get soil density or default
    const soilDensity = await this.getSoilDensity(
      zoneProperties,
      sensorEntity,
      conversionData,
      organisationId,
    );

    // Rest of the code remains same
    let processedFormula = formula;
    processedFormula = processedFormula.replace(/\bvalue\b/g, value.toString());
    processedFormula = processedFormula.replace(
      /\bbulkDensity\b/g,
      soilDensity.toString(),
    );
    processedFormula = processedFormula.replace(/\bdepth\b/g, depth.toString());

    return this.evaluateFormula(processedFormula);
  }

  /**
   * Simple conversion for basic formulas
   */
  private simpleConvert(value: number, formula: string): number {
    const processedFormula = formula.replace(/\bvalue\b/g, value.toString());
    return this.evaluateFormula(processedFormula);
  }

  /**
   * Get depth from sensor entity with fallback to default
   */
  private getDepth(
    sensorEntity?: SensorEntityForConversion,
    conversionData?: ConversionData,
  ): number {
    // First try to get from sensor properties
    if (sensorEntity?.properties?.depth) {
      const depth = this.convertDepth(sensorEntity.properties.depth);
      if (!isNaN(depth)) return depth;
    }

    // If not found in sensor, use default from conversion data
    const defaultDepth = conversionData?.defaultParameters?.depth ?? '15 cm';
    return this.convertDepth(defaultDepth);
  }

  /**
   * Get soil density from zone properties with fallback to default
   * Fetches zone data from repositories if available
   */
  private async getSoilDensity(
    zoneProperties?: ZonePropertiesForConversion,
    sensorEntity?: SensorEntityForConversion,
    conversionData?: ConversionData,
    organisationId?: string, // Add this parameter
  ): Promise<number> {
    // First try from zone properties
    if (zoneProperties?.soilDensity) {
      const soilDensity = this.convertSoilDensity(zoneProperties.soilDensity);
      if (!isNaN(soilDensity)) return soilDensity;
    }

    // Try fetching from DB if we have the IDs
    if (sensorEntity?.zoneId) {
      try {
        const fetchedZoneProperties = await this.fetchZoneProperties(
          sensorEntity,
          organisationId || '',
        );
        if (fetchedZoneProperties?.soilDensity) {
          const soilDensity = this.convertSoilDensity(
            fetchedZoneProperties.soilDensity,
          );
          if (!isNaN(soilDensity)) return soilDensity;
        }
      } catch (error) {
        console.warn('Failed to fetch zone properties:', error);
      }
    }

    // If nothing found, use default from conversion data
    const defaultDensity =
      conversionData?.defaultParameters?.bulkDensity ?? '1.1 gm/cm³';
    return this.convertSoilDensity(defaultDensity);
  }

  /**
   * Fetch zone properties from repositories
   * Tries to find zone in farm -> polyhouse -> zone/nursery hierarchy
   */
  private async fetchZoneProperties(
    sensorEntity: SensorEntityForConversion,
    organisationId: string, // Add this parameter
  ): Promise<ZonePropertiesForConversion | null> {
    try {
      const { zoneId } = sensorEntity;
      if (!zoneId) return null;

      // Get entity type from ID prefix
      const prefix = zoneId.substring(0, 2);

      // First fetch farm data since it contains all entities
      const farms = await this.farmRepo.getAllFarm(organisationId); // TODO: Need organisationId
      if (!farms?.length) return null;

      // Based on prefix, search for the entity
      switch (prefix) {
        case 'fm': // Farm
          const farm = farms.find((f) => f.farmId === zoneId);
          return farm?.properties || null;

        case 'pl': // Polyhouse
          for (const farm of farms) {
            const polyhouse = farm.polyhouses?.find(
              (p) => p.polyhouseId === zoneId,
            );
            if (polyhouse?.properties) return polyhouse.properties;
          }
          break;

        case 'zn': // Zone
          for (const farm of farms) {
            for (const polyhouse of farm.polyhouses || []) {
              const zone = polyhouse.zones?.find((z) => z.zoneId === zoneId);
              if (zone?.properties) return zone.properties;
            }
          }
          break;

        case 'nu': // Nursery
          for (const farm of farms) {
            for (const polyhouse of farm.polyhouses || []) {
              const nursery = polyhouse.nurseries?.find(
                (n) => n.nurseryId === zoneId,
              );
              if (nursery?.properties) return nursery.properties;
            }
          }
          break;
      }

      return null;
    } catch (error) {
      console.error('Error fetching zone properties:', error);
      return null;
    }
  }
  /**
   * Safely evaluate mathematical formulas
   */
  private evaluateFormula(formula: string): number {
    try {
      // Validate that the formula only contains safe mathematical operations
      const safeFormulaRegex = /^[0-9+\-*/().\s]+$/;

      if (!safeFormulaRegex.test(formula)) {
        throw new Error(`Unsafe formula detected: ${formula}`);
      }

      // Use Function constructor for safer evaluation than eval
      return new Function(`"use strict"; return (${formula})`)();
    } catch (error) {
      console.error('Error evaluating formula:', formula, error);
      throw new Error(`Invalid formula: ${formula}`);
    }
  }

  private convertSoilDensity(value: string | number): number {
    if (typeof value === 'number') return value;

    // Extract number from string like "1.1 gm/cm³"
    const match = value.match(/(\d+\.?\d*)/);
    if (!match) return 0;

    const density = parseFloat(match[1]);
    // Convert from g/cm³ to kg/m³ (multiply by 1000)
    return density * 1000;
  }

  private convertDepth(value: string | number): number {
    if (typeof value === 'number') return value;

    // Extract number from string like "15 cm"
    const match = value.match(/(\d+\.?\d*)/);
    if (!match) return 0;

    const depth = parseFloat(match[1]);
    // Convert from cm to m (divide by 100)
    return depth / 100;
  }
}
