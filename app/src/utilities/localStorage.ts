import { LOCAL_STORAGE_KEYS } from "@/config/consts";
import SessionSelectors from "@/redux/session/selectors";
import { store } from "@/redux/store";
import sha256 from "crypto-js/sha256";

const encodePreferencesKey = (phoneNumber: string) =>
  sha256(phoneNumber).toString();

export const setAuthStatusInLocalStorage = (authStatus: boolean) => {
  localStorage.setItem(
    "growloc.isAuthed",
    authStatus ? "authenticated" : "unauthenticated"
  );
};

export const getIsAuthenticated = () => {
  const authStatus = localStorage.getItem("growloc.isAuthed");
  return authStatus === "authenticated";
};

export const getCurrentPreferenceValueFromStorage = (key: string) => {
  const userDetails = SessionSelectors.SelectUserDetails(store.getState());
  if (!userDetails) return null;

  const preferences = localStorage.getItem(
    encodePreferencesKey(userDetails.phone_number)
  );
  if (preferences === null || preferences.toString() === "undefined")
    return null;
  return JSON.parse(preferences).current?.[key];
};

export const setCurrentPreferenceValueInStorage = (
  key: string,
  value: string | null
) => {
  const userDetails = SessionSelectors.SelectUserDetails(store.getState());
  if (!userDetails) return null;

  const preferences = JSON.parse(
    localStorage.getItem(encodePreferencesKey(userDetails.phone_number)) || "{}"
  );
  const current = preferences.current || {};
  current[key] = value;
  preferences.current = current;
  localStorage.setItem(
    encodePreferencesKey(userDetails.phone_number),
    JSON.stringify(preferences)
  );
};

export const setPreferenceValueInStorage = (
  key: string,
  value: string | null
) => {
  const organizationId = getCurrentPreferenceValueFromStorage(
    LOCAL_STORAGE_KEYS.organization
  );
  const userDetails = SessionSelectors.SelectUserDetails(store.getState());
  if (!userDetails) return null;

  if (!organizationId) return null;

  const preferences = JSON.parse(
    localStorage.getItem(encodePreferencesKey(userDetails.phone_number)) || "{}"
  );

  preferences[organizationId] = preferences[organizationId] || {};

  const current = preferences[organizationId];
  current[key] = value;
  preferences[organizationId] = current;
  localStorage.setItem(
    encodePreferencesKey(userDetails.phone_number),
    JSON.stringify(preferences)
  );
};

export const getPreferenceValueFromStorage = (
  organizationId: string,
  key?: string
) => {
  const userDetails = SessionSelectors.SelectUserDetails(store.getState());
  if (!userDetails) return null;

  const preferences = localStorage.getItem(
    encodePreferencesKey(userDetails.phone_number)
  );
  if (preferences === null || preferences.toString() === "undefined")
    return null;

  if (key) {
    return JSON.parse(preferences)?.[organizationId]?.[key];
  }

  return JSON.parse(preferences)?.[organizationId];
};

export const getForgotPasswordTimeInterval = (phoneNumber: string) => {
  return JSON.parse(localStorage.getItem(phoneNumber) || "{}");
};

export const setForgotPasswordTimeInterval = (phoneNumber: string) => {
  const forgotPassword = JSON.parse(localStorage.getItem(phoneNumber) || "{}");
  if (!forgotPassword || Object.keys(forgotPassword).length === 0) {
    localStorage.setItem(phoneNumber, JSON.stringify({ count: "60" }));
  } else {
    const currentCount = parseInt(forgotPassword.count, 10) || 0;
    localStorage.setItem(
      phoneNumber,
      JSON.stringify({ count: `${currentCount + 30}` })
    );
  }
};

type tokens = {
  accessToken: string;
  refreshToken: string;
  idToken: string;
};

export const setAuthTokens = (tokens: tokens) => {
  localStorage.setItem(LOCAL_STORAGE_KEYS.authTokens, JSON.stringify(tokens));
};

export const getAuthTokens = (): tokens => {
  const tokens = JSON.parse(
    localStorage.getItem(LOCAL_STORAGE_KEYS.authTokens) || "{}"
  );
  return tokens;
};
