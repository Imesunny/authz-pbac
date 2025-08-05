import { getTranslation } from "@/translation/i18n";

export const LIFECYCLE_INDICATOR = {
  ACTIVE: "Active",
  IN_ACTIVE: "Inactive",
};
export const isActiveLifeCycle = (status: string) => {
  const getStatusTag = (label: string, color: string) => (
    <span className="activeTag" style={{ backgroundColor: color }}>
      {label}
    </span>
  );

  switch (status) {
    case LIFECYCLE_INDICATOR.ACTIVE:
      return getStatusTag(getTranslation("farm.device.active"), "green");
    case LIFECYCLE_INDICATOR.IN_ACTIVE:
      return getStatusTag(getTranslation("global.inactive"), "red");
    default:
      return null;
  }
};
