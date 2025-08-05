export function SetPrecision(num: number, precision: number = 2): number {
  return Number(num.toFixed(precision));
}
