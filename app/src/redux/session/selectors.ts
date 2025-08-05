import { RootState } from "../store";

class SessionSelectors {
  static SelectUserDetails = (state: RootState) => state.session.details;
  static SelectAccountApprovalStatus = (state: RootState) =>
    state.session.accountApprovalStatus;

  static SelectSelectedLanguage = (state: RootState) =>
    state.session?.currentLanguage;
  static SelectIsRelianceAccount = (state: RootState) =>
    state.session?.isRelianceAccount;
}

export default SessionSelectors;
