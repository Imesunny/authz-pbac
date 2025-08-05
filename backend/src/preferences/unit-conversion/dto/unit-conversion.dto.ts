export class CreateUnitConversionDto {
  from: string;
  to: string;
  formula: string;
  defaultParameters?: Record<string, any>;
}

export class UpdateUnitConversionDto {
  from?: string;
  to?: string;
  formula?: string;
  defaultParameters?: Record<string, any>;
}

export class UnitConversionResponseDto {
  from: string;
  to: string;
  formula: string;
  defaultParameters?: Record<string, any>;
}

export class BulkCreateUnitConversionDto {
  conversions: CreateUnitConversionDto[];
}
