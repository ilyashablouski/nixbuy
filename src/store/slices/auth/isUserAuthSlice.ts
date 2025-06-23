import { createSlice, PayloadAction } from "@reduxjs/toolkit";

import { RootState } from "@/store";

interface IInitialState {
  isAuth: boolean;
  isAuthInitialized: boolean;
}

const initialState: IInitialState = {
  isAuth: false,
  isAuthInitialized: false,
};

export const isUserAuthSlice = createSlice({
  name: "isUserAuth",
  initialState,
  reducers: {
    setIsUserAuth(state, action: PayloadAction<boolean>) {
      state.isAuth = action.payload;
    },
    setIsAuthInitialized(state, action: PayloadAction<boolean>) {
      state.isAuthInitialized = action.payload;
    },
  },
});

export const selectIsUserAuth = (state: RootState) => state.isUserAuth.isAuth;
export const selectIsAuthInitialized = (state: RootState) => state.isUserAuth.isAuthInitialized;

export const { setIsUserAuth, setIsAuthInitialized } = isUserAuthSlice.actions;

export default isUserAuthSlice.reducer;
