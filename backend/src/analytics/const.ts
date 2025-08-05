export enum AnalyticsType {
  TASK = 'task',
  MORTALITY_RATIO = 'mortality_ratio',
  HARVEST_BY_BATCH = 'batch_wise_harvest',
  HARVEST_BY_LIFE_CYCLE = 'life_cycle_wise_harvest',
}

/*
 * Calculate irrigation requirements for Napier Grass.
 *
 * @param {number} eto - Reference Evapotranspiration (mm/day)
 * @param {number} kc - Crop Coefficient for Napier Grass
 * @param {number} precip - Daily rainfall (mm)
 * @param {number} eff - Irrigation system efficiency (%)
 * @returns {object} - Irrigation requirements with values and units
 */
export const calculateNapierIrrigation = (
  eto: number,
  kc: number,
  precip: number,
  eff: number,
) => {
  // Step 1: Crop Evapotranspiration (ETc)
  const etc = eto * kc;
  // Step 2: Effective Rainfall (Pe)
  const pe = 0.7 * precip;
  // Step 3: Net Irrigation Requirement (NIR)
  const nir = Math.max(0, etc - pe);
  // Step 4: Gross Irrigation Requirement (GIR)
  const gir = nir / (eff / 100);
  // Step 5: Convert GIR into different units
  const gir_ha_liters = gir * 10000;
  const gir_acre_liters = gir * 4046.86;
  const gir_ha_m3 = gir * 10;
  const gir_acre_m3 = gir * 4.04686;
  // Return results with units
  return {
    etc: `${etc.toFixed(2)} mm/day`, // Crop water requirement
    pe: `${pe.toFixed(2)} mm/day`, // Effective rainfall
    nir: `${nir.toFixed(2)} mm/day`, // Net irrigation requirement
    gir: `${gir.toFixed(2)} mm/day`, // Gross irrigation requirement
    gir_ha_liters: `${Math.round(gir_ha_liters)} L/ha/day`, // Liters per hectare
    gir_acre_liters: `${Math.round(gir_acre_liters)} L/acre/day`, // Liters per acre
    gir_ha_m3: `${gir_ha_m3.toFixed(2)} m³/ha/day`, // Cubic meters per hectare
    gir_acre_m3: `${gir_acre_m3.toFixed(2)} m³/acre/day`, // Cubic meters per acre
  };
};

export const CropCoefficient = (cropType: string) => {
  switch (cropType) {
    case 'fm80d707f3': // farm
      return 1.2;
    case 'pl30b96502': // 2.5 acre Model Farm
      return 1.2;
    case 'pl2bbeb597': // 2.5-acre APV farm
      return 0.6;
    case 'pld913ee77': // 1.5-acre Farm
      return 1.0;
    default:
      return 1.2;
  }
};
