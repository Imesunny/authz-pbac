import {
  LOCAL_STORAGE_KEYS,
  REDIRECT_TO_URL,
  TOKEN_EXPIRE_TIME,
} from "@/config/consts";
import routePaths from "@/config/routePaths";
import URLParamsConstant from "@/config/URLParamsConstant";
import ErrorModel from "@/models/error/errorModel";
import { router } from "@/routes";
import { getTranslation } from "@/translation/i18n";
import { SagaAction } from "@/types/redux";
import { runEffect } from "@/utilities/actionUtility";
import {
  getCurrentPreferenceValueFromStorage,
  getIsAuthenticated,
  setAuthStatusInLocalStorage,
  setAuthTokens,
  setCurrentPreferenceValueInStorage,
  setPreferenceValueInStorage,
} from "@/utilities/localStorage";
import { resultHasError } from "@/utilities/onError";
import { errorToast, successToast } from "@/utilities/toast";
import { CognitoUser } from "amazon-cognito-identity-js";
import { changeLanguage } from "i18next";
import { all, call, cancel, delay, put, takeEvery } from "redux-saga/effects";
import AppActions from "../actions";
import OrganizationActions from "../organization/actions";
import RequestingActions from "../requesting/actions";
import { store } from "../store";
import SessionActions from "./actions";
import SessionEffects from "./effects";
import CognitoSessionModel from "./models/login/CognitoSessionModel";
import UserPool from "./UserPool";

export function getCognitoUserObject(phoneNumber: string) {
  return new CognitoUser({
    Username: phoneNumber,
    Pool: UserPool(),
  });
}

const getCurrentUser = () => {
  return UserPool().getCurrentUser();
};

const getSession = async () => {
  return await new Promise((resolve, reject) => {
    const user = getCurrentUser();

    if (user) {
      user.getSession((err: any, session: any) => {
        if (err) {
          reject(err);
        } else {
          resolve(session);
        }
      });
    } else {
      reject();
      store.dispatch(SessionActions.logout(false));
    }
  });
};

const refreshTokens = async () => {
  const user = getCurrentUser();
  const session: any = await getSession();

  return await new Promise((resolve, reject) => {
    if (user && session) {
      user.refreshSession(session.refreshToken, (err, updatedUserSession) => {
        if (!err && updatedUserSession) {
          resolve(updatedUserSession);
        } else {
          reject();
        }
      });
    } else {
      reject();
      store.dispatch(SessionActions.logout(false));
    }
  });
};

function* USER_VERIFY(action: SagaAction): Generator {
  const cognitoUserObject: CognitoUser = getCognitoUserObject(
    `+${action.payload.phoneNumber}`
  );

  const result: boolean | ErrorModel | unknown = yield call(
    runEffect,
    action,
    SessionEffects.confirmUserRegistration,
    cognitoUserObject,
    action.payload.confirmationCode
  );

  if (resultHasError(result as ErrorModel)) yield cancel();

  successToast(getTranslation("login.userVerified"));
  router.navigate(routePaths.login);
}

function* REFRESH_TOKEN_SILENTLY(action: SagaAction): Generator {
  try {
    if (typeof action.payload === "boolean" && action.payload) {
      yield put(
        RequestingActions.setRequesting(
          SessionActions.REQUEST_REFRESH_TOKEN_SILENTLY,
          true
        )
      );
    }

    const result: CognitoSessionModel = yield call(refreshTokens);

    const cognitoSession = new CognitoSessionModel({
      refreshToken: result?.refreshToken?.token,
      idToken: result?.idToken?.jwtToken,
      accessToken: result?.accessToken?.jwtToken,
    });

    setAuthTokens(cognitoSession);

    yield put(SessionActions.setUserDetails(result?.idToken?.payload));
    yield call(SCHEDULE_REFRESH);
  } catch (error) {
    yield put(SessionActions.logout(false));
  } finally {
    yield put(
      RequestingActions.setRequesting(
        SessionActions.REQUEST_REFRESH_TOKEN_SILENTLY,
        false
      )
    );

    yield put(SessionActions.getLanguageFromStorage());
    yield put(OrganizationActions.getOrganizationFromStorage());
  }
}

function* SCHEDULE_REFRESH() {
  const onTimeout = () => {
    store.dispatch(SessionActions.refreshTokenSilently());
  };
  const worker = new Worker("/timeoutWorker.ts");
  worker.onmessage = onTimeout;
  worker.postMessage({ time: Math.ceil(TOKEN_EXPIRE_TIME * 0.95) * 1000 });
  yield;
}

function* REQUEST_LOGIN(action: SagaAction): Generator {
  yield put(SessionActions.setAccountApprovalStatus(""));

  const cognitoUserObject: CognitoUser = getCognitoUserObject(
    `+${action.payload.phoneNumber}`
  );

  const result: any = yield call(
    runEffect,
    action,
    SessionEffects.requestLogin,
    cognitoUserObject,
    `+${action.payload.phoneNumber}`,
    action.payload.password
  );

  if (resultHasError(result)) yield cancel();

  if (result.userDetails) {
    const isVerifiedByAdmin = result.userDetails?.["custom:isVerifiedByAdmin"];
    const organisationId = result.userDetails["custom:organisationId"];

    if (isVerifiedByAdmin === "0") {
      yield put(SessionActions.setUserDetails(result.userDetails));

      setAuthTokens(result.tokens);
      setAuthStatusInLocalStorage(true);
      yield call(SCHEDULE_REFRESH);
      yield call(GET_LANGUAGE_FROM_STORAGE);
      yield put(OrganizationActions.getOrganizationFromStorage());

      const searchParamsString = window.location.search;
      const params = new URLSearchParams(searchParamsString);
      const redirectToUrl = params.get(REDIRECT_TO_URL);

      if (redirectToUrl) {
        yield put(OrganizationActions.selectOrganization(organisationId));
        yield delay(100);

        router.navigate(
          redirectToUrl + (searchParamsString ? searchParamsString : "")
        );
      } else {
        router.navigate(routePaths.organization);
      }
    } else if (isVerifiedByAdmin === "1") {
      yield put(
        SessionActions.setAccountApprovalStatus(
          getTranslation("login.adminApprovalPending")
        )
      );
    } else if (isVerifiedByAdmin === "2") {
      yield put(
        SessionActions.setAccountApprovalStatus(
          getTranslation("login.adminApprovalRejected")
        )
      );
    }
  }
}

function* GET_LANGUAGE_FROM_STORAGE(): Generator {
  const searchParams = new URLSearchParams(window.location.search);
  const language = searchParams.get(URLParamsConstant.LANGUAGE);

  if (language) {
    yield put(SessionActions.changeLanguage(language));
    yield cancel();
  }

  const languagePreference: any = yield getCurrentPreferenceValueFromStorage(
    LOCAL_STORAGE_KEYS.language
  );

  yield put(
    SessionActions.changeLanguage(
      languagePreference ? languagePreference : "en"
    )
  );
}

function* GET_LANGUAGE_FROM_STORAGE_FINISHED(action: SagaAction) {
  // const urlParameter = {
  //   [URLParamsConstant.FARM_ID]: action.payload,
  // }
  // setURLParameters(urlParameter)

  changeLanguage(action.payload);

  yield call(
    setCurrentPreferenceValueInStorage,
    LOCAL_STORAGE_KEYS.language,
    action.payload
  );

  yield call(
    setPreferenceValueInStorage,
    LOCAL_STORAGE_KEYS.language,
    action.payload
  );
}

function* LOGOUT(action: SagaAction) {
  yield put(
    SessionActions.getIsRelianceAccount(
      action.payload.organizationId === "or0ced1f25"
    )
  );

  const user = getCurrentUser();

  user?.signOut();
  yield put(AppActions.resetStore());
  if (getIsAuthenticated() && !action.payload) {
    errorToast(getTranslation("global.unauthorizedErr"));
  }
  yield call(setAuthStatusInLocalStorage, false);
  localStorage.removeItem(LOCAL_STORAGE_KEYS.authTokens);

  router.navigate(routePaths.login);
}

function* UPDATE_USER_DETAILS(action: SagaAction): Generator {
  const user = getCurrentUser();

  if (!user) {
    yield put(SessionActions.logout(false));
  }

  const result: any = yield call(
    runEffect,
    action,
    SessionEffects.updateUserDetails,
    user,
    action.payload
  );

  if (resultHasError(result)) yield cancel();

  successToast(getTranslation("profile.updateMsg"));
  store.dispatch(SessionActions.refreshTokenSilently());
}

// function* INIT() {
//   if (getIsAuthenticated()) {
//     // yield call(REFRESH_TOKEN_SILENTLY, true);
//     // yield call(GET_LANGUAGE_FROM_STORAGE);
//     // yield put(OrganizationActions.getOrganizationFromStorage());
//   }
// }

// function* LOGINFLOW() {
//   yield takeEvery(SessionActions.REQUEST_LOGIN, REQUEST_LOGIN);
//   yield takeEvery(
//     SessionActions.REQUEST_REFRESH_TOKEN_SILENTLY,
//     REFRESH_TOKEN_SILENTLY
//   );

//   yield takeEvery(SessionActions.REQUEST_USER_VERIFICATION, USER_VERIFY);

//   yield takeEvery(
//     SessionActions.GET_LANGUAGE_FROM_STORAGE,
//     GET_LANGUAGE_FROM_STORAGE
//   );
//   yield takeEvery(
//     SessionActions.GET_LANGUAGE_FROM_STORAGE_FINISHED,
//     GET_LANGUAGE_FROM_STORAGE_FINISHED
//   );
//   yield takeEvery(SessionActions.LOGOUT, LOGOUT);
//   yield takeEvery(SessionActions.UPDATE_USER_DETAILS, UPDATE_USER_DETAILS);
// }

export default function* rootSaga() {
  yield all([
    takeEvery(SessionActions.REQUEST_LOGIN, REQUEST_LOGIN),
    takeEvery(
      SessionActions.REQUEST_REFRESH_TOKEN_SILENTLY,
      REFRESH_TOKEN_SILENTLY
    ),

    takeEvery(SessionActions.REQUEST_USER_VERIFICATION, USER_VERIFY),

    takeEvery(
      SessionActions.GET_LANGUAGE_FROM_STORAGE,
      GET_LANGUAGE_FROM_STORAGE
    ),
    takeEvery(
      SessionActions.GET_LANGUAGE_FROM_STORAGE_FINISHED,
      GET_LANGUAGE_FROM_STORAGE_FINISHED
    ),
    takeEvery(SessionActions.LOGOUT, LOGOUT),
    takeEvery(SessionActions.UPDATE_USER_DETAILS, UPDATE_USER_DETAILS),
  ]);
}
