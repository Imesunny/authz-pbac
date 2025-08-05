import { getTranslation } from "@/translation/i18n";
import { Device } from "./types";
import { SYSTEM_GENERATED_DEVICE } from "@/config/consts";

export const deviceValue = (
  device: Device | null | undefined,
  deviceIds?: string[]
) => {
  const getStatusTag = (label: string, color: string) => (
    <span className="activeTag" style={{ backgroundColor: color }}>
      {label}
    </span>
  );

  if (deviceIds && Array.isArray(deviceIds) && deviceIds.length > 0) {
    return getStatusTag(getTranslation("farm.device.configured"), "green");
  }

  if (!device || device.name === SYSTEM_GENERATED_DEVICE) {
    return getStatusTag(getTranslation("farm.device.notConfigured"), "orange");
  }

  switch (device.status) {
    case "up":
      return getStatusTag(getTranslation("farm.device.active"), "green");
    case "down":
      return getStatusTag(getTranslation("farm.device.down"), "red");
    default:
      return null;
  }
};

export const deviceValueWithStatus = (
  device: Device | null | undefined,
  deviceIds?: string[]
) => {
  if (deviceIds && Array.isArray(deviceIds) && deviceIds.length > 0) {
    return { value: getTranslation("farm.device.configured"), status: true };
  }

  if (!device || device.name === SYSTEM_GENERATED_DEVICE) {
    return {
      value: getTranslation("farm.device.notConfigured"),
      status: false,
    };
  }

  switch (device.status) {
    case "up":
      return { value: getTranslation("farm.device.active"), status: true };
    case "down":
      return { value: getTranslation("farm.device.down"), status: false };
    default:
      return null;
  }
};
