import { RootState } from "../store";

export default class BreadcrumbSelectors {
  static SelectBreadcrumbUrl = (state: RootState) =>
    state?.breadcrumb?.currentUrl;

  static SelectMappedIds = (state: RootState) => state?.breadcrumb?.mappedIds;
}
