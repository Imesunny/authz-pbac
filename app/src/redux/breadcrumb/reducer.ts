import BaseReducer from "@/utilities/baseReducer";
import OrganizationActions from "../organization/actions";
import BreadcrumbActions from "./action";

const initialState = {
  currentUrl: null,
  mappedIds: null,
};

export default BaseReducer(initialState, {
  [OrganizationActions.RESET_REDUX_STATE](state) {
    return {
      ...state,
      ...initialState,
    };
  },

  [BreadcrumbActions.SET_NAVIGATION_URL](state, action) {
    return {
      ...state,
      currentUrl: action.payload,
    };
  },

  [BreadcrumbActions.SET_MAPPED_IDS](state, action) {
    return {
      ...state,
      mappedIds: action.payload,
    };
  },
});
