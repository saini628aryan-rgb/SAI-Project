
import { configureStore, combineReducers } from '@reduxjs/toolkit';

import authSlice from './slice/authSlice';
import organizationSlice from './slice/organizationSlice';
import departmentSlice from './slice/departmentSlice';
import employeeSlice from './slice/employeeSlice';
import locationSlice from './slice/locationSlice';
import locatorSlice from './slice/locatorSlice';
import uomSlice from './slice/uomSlice';
import userSlice from './slice/userSlice';
import vendorSlice from './slice/vendorSlice';
import itemSlice from './slice/itemSlice';
import ohqSlice from './slice/ohqSlice';

const rootReducer = combineReducers({
  auth: authSlice,
  organizations: organizationSlice,
  departments: departmentSlice,
  employees: employeeSlice,
  locations: locationSlice,
  locators: locatorSlice,
  uoms: uomSlice,
  users: userSlice,
  vendors: vendorSlice,
  item: itemSlice,
  ohq: ohqSlice,
});

const SESSION_KEY = "sai_auth_session";

const loadAuthSession = () => {
  try {
    const savedSession = sessionStorage.getItem(SESSION_KEY);

    if (!savedSession) {
      return undefined;
    }

    const parsedSession = JSON.parse(savedSession);

    if (
      !parsedSession ||
      typeof parsedSession !== "object" ||
      typeof parsedSession.token !== "string" ||
      !parsedSession.token.trim() ||
      !parsedSession.userCd ||
      !parsedSession.userRole ||
      !parsedSession.userDetails ||
      !parsedSession.organizationDetails
    ) {
      sessionStorage.removeItem(SESSION_KEY);
      return undefined;
    }

    return parsedSession;
  } catch (error) {
    sessionStorage.removeItem(SESSION_KEY);
    return undefined;
  }
};

const preloadedAuth = loadAuthSession();

const store = configureStore({
  reducer: rootReducer,
  preloadedState: preloadedAuth
    ? { auth: preloadedAuth }
    : undefined,
});

store.subscribe(() => {
  const auth = store.getState().auth;

  try {
    if (auth?.token && auth?.userCd && auth?.userRole) {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(auth));
    } else {
      sessionStorage.removeItem(SESSION_KEY);
    }
  } catch (error) {
    console.error("Unable to save the login session.");
  }
});

export default store;
