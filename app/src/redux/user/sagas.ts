import { takeEvery, takeLatest, all, call, put, cancel, select } from "redux-saga/effects";
import UserActions from "./actions";
import { createAction, runEffect } from "@/utilities/actionUtility";
import UserEffects from "./effects";
import { SagaAction } from "@/types/redux";
import UserModel from "./models/createModels/userModel";
import removeEmpty from "@/utilities/objectUtility";
import { CognitoUser } from "amazon-cognito-identity-js";
import { getCognitoUserObject } from "../session/sagas";
import { resultHasError } from "@/utilities/onError";
import { successToast } from "@/utilities/toast";
import { router } from "@/routes";
import UserSelectors from "./selectors";
import { getTranslation } from "@/translation/i18n";
import ErrorModel from "@/models/error/errorModel";
import { User } from "@/pages/userManagement/types";
import { normalizeData } from "@/types/normalize";
import { setForgotPasswordTimeInterval } from "@/utilities/localStorage";
import PermissionService from '@/services/permissionService';
import { message } from 'antd';

function* FETCH_USERS(action: SagaAction) {
  yield call(runEffect, action, UserEffects.getUsers);
}

function* CREATE_USER(action: SagaAction) {
  const user = new UserModel(action.payload);
  const result: User | ErrorModel = yield call(
    runEffect,
    action,
    UserEffects.createUser,
    removeEmpty(user.toJSON())
  );
  if (resultHasError(result as ErrorModel)) yield cancel();

  const userResponse = result as User;
  if (userResponse.roles.includes("OWNER")) {
    yield put(UserActions.fetchUsers());
  }
  successToast(
    `${user.firstName} ${user.lastName} ${getTranslation(
      "global.isCreatedSucessfully"
    )}`
  );
}

function* REQUEST_RESET_PASSWORD_OTP(action: SagaAction): Generator {
  const { isUserVerified, payload } = action.payload;
  const cognitoUserObject: CognitoUser = getCognitoUserObject(
    `+${payload.phone}`
  );

  if (!isUserVerified) {
    const result: boolean | ErrorModel | unknown = yield call(
      runEffect,
      action,
      UserEffects.sendResetPasswordOTP,
      cognitoUserObject
    );

    if (resultHasError(result as ErrorModel)) yield cancel();

    successToast(getTranslation("forgotPassword.otpSentSuccessfully"));
  } else {
    const result: boolean | ErrorModel | unknown = yield call(
      runEffect,
      action,
      UserEffects.sendVerificationOTP,
      cognitoUserObject
    );

    if (resultHasError(result as ErrorModel)) yield cancel();
  }

  setForgotPasswordTimeInterval(payload.phone);
}

function* RESET_PASSWORD(action: SagaAction): Generator {
  const cognitoUserObject: CognitoUser = getCognitoUserObject(
    `+${action.payload.phoneNumber}`
  );

  const result: boolean | ErrorModel | unknown = yield call(
    runEffect,
    action,
    UserEffects.resetPasswordByOtp,
    cognitoUserObject,
    action.payload.otp,
    action.payload.password
  );

  if (resultHasError(result as ErrorModel)) yield cancel();

  yield put(
    createAction(UserActions.REQUEST_RESET_PASSWORD_OTP_FINISHED, false)
  );

  successToast(getTranslation("forgotPassword.passwordUpdatedSuccess"));
  router.navigate("/login");
}

function* PATCH_USER(action: SagaAction) {
  const user: User = yield select(
    UserSelectors.selectUserById,
    action.payload.id
  );
  const result: User | ErrorModel = yield call(
    runEffect,
    action,
    UserEffects.updateUser,
    {
      id: action.payload.id,
      data: action.payload.data,
    }
  );

  if (resultHasError(result as ErrorModel)) yield cancel();
  const users: normalizeData = yield select(
    UserSelectors.selectNormalizedUsers
  );

  if (
    !user.roles.includes("OWNER") &&
    action.payload.data.roles &&
    action.payload.data.roles.includes("OWNER")
  ) {
    yield put(UserActions.fetchUsers());
  }

  const updatedUsers = {
    ...users.entities.users,
    [action.payload.id]: { ...result, ...action.payload.data },
  };

  yield put(
    UserActions.updateUsersLocally({
      selectedUser: { ...result, ...action.payload.data },
      users: {
        result: users.result,
        entities: { users: updatedUsers },
      },
    })
  );
}

function* DELETE_USER(action: SagaAction) {
  const result: User | ErrorModel = yield call(
    runEffect,
    action,
    UserEffects.deleteUser,
    action.payload
  );
  if (resultHasError(result as ErrorModel)) yield cancel();

  const users: normalizeData = yield select(
    UserSelectors.selectNormalizedUsers
  );
  const deletedUser: User = yield select(
    UserSelectors.selectUserById,
    action.payload
  );
  const uesrIds: string[] = users.result as string[];
  const userIds = uesrIds.filter((userId: string) => userId !== action.payload);
  const { [action.payload]: _, ...newUsers } = users?.entities?.users;
  yield put(
    UserActions.updateUsersLocally({
      selectedUser: null,
      users: {
        result: userIds,
        entities: { users: newUsers },
      },
    })
  );
  yield put(UserActions.unSelectUser());
  successToast(
    `${deletedUser.firstName} ${deletedUser.lastName} ${getTranslation(
      "global.isDeletedSuccessfully"
    )}`
  );
}

// Create user with permissions
function* createUserWithPermissions(action: any): Generator<any, void, any> {
  try {
    const { userData, permissions } = action.payload;
    const response = yield call(PermissionService.createUserWithPermissions, { userData, permissions });
    
    if (response.success) {
      yield put(UserActions.createUserWithPermissionsFinished(response.data));
      message.success('User created with permissions successfully');
    } else {
      yield put(UserActions.createUserWithPermissionsFinished({ error: response.message }));
      message.error(response.message || 'Failed to create user with permissions');
    }
  } catch (error: any) {
    yield put(UserActions.createUserWithPermissionsFinished({ error: error.message }));
    message.error('Failed to create user with permissions');
  }
}

// Update user permissions
function* updateUserPermissions(action: any): Generator<any, void, any> {
  try {
    const { userId, permissions } = action.payload;
    const response = yield call(PermissionService.updateUserPermissions, userId, permissions);
    
    if (response.success) {
      yield put(UserActions.updateUserPermissionsFinished(response.data));
      message.success('User permissions updated successfully');
    } else {
      yield put(UserActions.updateUserPermissionsFinished({ error: response.message }));
      message.error(response.message || 'Failed to update user permissions');
    }
  } catch (error: any) {
    yield put(UserActions.updateUserPermissionsFinished({ error: error.message }));
    message.error('Failed to update user permissions');
  }
}

// Fetch user permissions
function* fetchUserPermissions(action: any): Generator<any, void, any> {
  try {
    const userId = action.payload;
    const response = yield call(PermissionService.fetchUserPermissions, userId);
    
    if (response.success) {
      yield put(UserActions.fetchUserPermissionsFinished(response.data));
    } else {
      yield put(UserActions.fetchUserPermissionsFinished({ error: response.message }));
    }
  } catch (error: any) {
    yield put(UserActions.fetchUserPermissionsFinished({ error: error.message }));
  }
}

// Get available permissions
function* getAvailablePermissions(action: any): Generator<any, void, any> {
  try {
    const { resourceType } = action.payload;
    const response = yield call(PermissionService.getAvailablePermissions, resourceType);
    
    if (response.success) {
      yield put(UserActions.getAvailablePermissionsFinished(response.data));
    } else {
      yield put(UserActions.getAvailablePermissionsFinished({ error: response.message }));
    }
  } catch (error: any) {
    yield put(UserActions.getAvailablePermissionsFinished({ error: error.message }));
  }
}

// Get permission templates
function* getPermissionTemplates(): Generator<any, void, any> {
  try {
    const response = yield call(PermissionService.getPermissionTemplates);
    
    if (response.success) {
      yield put(UserActions.getPermissionTemplatesFinished(response.data));
    } else {
      yield put(UserActions.getPermissionTemplatesFinished({ error: response.message }));
    }
  } catch (error: any) {
    yield put(UserActions.getPermissionTemplatesFinished({ error: error.message }));
  }
}

// Get runtime permissions
function* getRuntimePermissions(): Generator<any, void, any> {
  try {
    const response = yield call(PermissionService.getRuntimePermissions);
    
    if (response.success) {
      yield put(UserActions.getRuntimePermissionsFinished(response.data));
    } else {
      yield put(UserActions.getRuntimePermissionsFinished({ error: response.message }));
    }
  } catch (error: any) {
    yield put(UserActions.getRuntimePermissionsFinished({ error: error.message }));
  }
}

export default function* userSaga() {
  yield all([
    takeEvery(UserActions.FETCH_USERS, FETCH_USERS),
    takeEvery(UserActions.CREATE_USER, CREATE_USER),
    takeEvery(
      UserActions.REQUEST_RESET_PASSWORD_OTP,
      REQUEST_RESET_PASSWORD_OTP
    ),
    takeEvery(UserActions.RESET_PASSWORD, RESET_PASSWORD),
    takeEvery(UserActions.UPDATE_USER_FIRST_NAME, PATCH_USER),
    takeEvery(UserActions.UPDATE_USER_LAST_NAME, PATCH_USER),
    takeEvery(UserActions.UPDATE_USER_ROLES, PATCH_USER),
    takeEvery(UserActions.DELETE_USER, DELETE_USER),
    takeEvery(UserActions.PATCH_USER, PATCH_USER),
    takeLatest(UserActions.CREATE_USER_WITH_PERMISSIONS, createUserWithPermissions),
    takeLatest(UserActions.UPDATE_USER_PERMISSIONS, updateUserPermissions),
    takeLatest(UserActions.FETCH_USER_PERMISSIONS, fetchUserPermissions),
    takeLatest(UserActions.GET_AVAILABLE_PERMISSIONS, getAvailablePermissions),
    takeLatest(UserActions.GET_PERMISSION_TEMPLATES, getPermissionTemplates),
    takeLatest(UserActions.GET_RUNTIME_PERMISSIONS, getRuntimePermissions),
  ]);
}
