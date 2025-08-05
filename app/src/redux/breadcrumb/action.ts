import { createAction } from "@/utilities/actionUtility";

const BreadcrumbActions = {
  REQUEST_NAVIGATION_URL: "breadcrumbs/REQUEST_NAVIGATION_URL",
  SET_NAVIGATION_URL: "breadcrumbs/SET_NAVIGATION_URL",
  SET_MAPPED_IDS: "breadcrumbs/SET_MAPPED_IDS",

  requestBreadcrumbUrl(url: string, callAfterRequestSuccess?: () => void) {
    return createAction(this.REQUEST_NAVIGATION_URL, {
      url,
      callAfterRequestSuccess,
    });
  },

  setBreadcrumbUrl(url: string) {
    return createAction(this.SET_NAVIGATION_URL, url);
  },

  setMappedIds(mappedIds: { [k: string]: string }) {
    return createAction(this.SET_MAPPED_IDS, mappedIds);
  },
};
export default BreadcrumbActions;
