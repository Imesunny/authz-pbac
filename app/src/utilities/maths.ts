export const roundToOneDecimal = (num: number) => {
  return Math.round(num * 10) / 10;
};

export const roundToTwoDecimals = (num: number) => {
  return Math.round(num * 100) / 100;
};
