import { getTranslation } from "@/translation/i18n";

export const parameterOperators = [
  { label: "Equals", value: "equals" },
  { label: "Greater Than", value: "greaterThan" },
  { label: "Less Than", value: "lessThan" },
  { label: "Greater Than or Equals", value: "greaterThanInclusive" },
];

export const toJSONRuleOperators: { [key: string]: string } = {
  decreaseBelow: "lessThan",
  increaseAbove: "greaterThan",
};

export const toOperatorLabel: { [key: string]: string } = {
  decreaseBelow: getTranslation("alertConfig.decreasesBelow"),
  increaseAbove: getTranslation("alertConfig.increasesAbove"),
  isBetween: getTranslation("alertConfig.isBetween"),
};

export const toNormalRuleOperators: { [key: string]: string } = {
  lessThan: "decreaseBelow",
  greaterThan: "increaseAbove",
};

export const periodicityUnitValueToLabel: { [key: string]: string } = {
  MINUTES: getTranslation("alertConfig.minutes"),
  HOURS: getTranslation("alertConfig.hours"),
  DAYS: getTranslation("alertConfig.days"),
};

export const channelToColor: { [key: string]: string } = {
  EMAIL: "red",
  WHATSAPP: "green",
  SMS: "blue",
};

export const channelValueToLabel: { [key: string]: string } = {
  EMAIL: getTranslation("alertConfig.email"),
  WHATSAPP: getTranslation("alertConfig.whatsapp"),
  SMS: getTranslation("alertConfig.sms"),
};

export const channelOptions = [
  { label: getTranslation("alertConfig.email"), value: "EMAIL" },
  {
    label: getTranslation("alertConfig.whatsapp"),
    value: "WHATSAPP",
  },
  { label: getTranslation("alertConfig.sms"), value: "SMS" },
];

export const DEVICE_STATUS = "DEVICE_STATUS";

export const ruleOperators = {
  decreaseBelow: "decreaseBelow",
  increaseAbove: "increaseAbove",
  isBetween: "isBetween",
};
