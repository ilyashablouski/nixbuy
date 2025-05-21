import { createSlice, PayloadAction } from '@reduxjs/toolkit';

import { AUTH_PATHS } from '@/components/Auth/constants/AUTH_PATHS';
import { RootState } from '@/store';

interface IInitialState {
  authPath: string;
  isAuthPortal: boolean;
}

const initialState: IInitialState = {
  authPath: AUTH_PATHS.logIn,
  isAuthPortal: false,
};

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setAuthPath(state, action: PayloadAction<string>) {
      state.authPath = action.payload;
    },
    resetAuthPath(state) {
      state.authPath = AUTH_PATHS.logIn;
    },
    setIsAuthPortal(state, action: PayloadAction<boolean>) {
      state.isAuthPortal = action.payload;
    },
  },
});

export const currentAuthPath = (state: RootState) => state.auth.authPath;
export const isAuthPortal = (state: RootState) => state.auth.isAuthPortal;

export const { setAuthPath, resetAuthPath, setIsAuthPortal } = authSlice.actions;

export default authSlice.reducer;
