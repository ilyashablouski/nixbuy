import { createSlice, PayloadAction } from '@reduxjs/toolkit';

import { RootState } from '@/store';

export interface IInitialState {
  changePasswordFormValues: {
    oldPassword: string;
    newPassword: string;
  };
}

const initialState: IInitialState = {
  changePasswordFormValues: {
    oldPassword: '',
    newPassword: '',
  },
};

export const twoFactorAuthSlice = createSlice({
  name: 'twoFactorAuth',
  initialState,
  reducers: {
    setChangePasswordFormValues(
      state,
      action: PayloadAction<{ oldPassword: string; newPassword: string }>,
    ) {
      state.changePasswordFormValues = action.payload;
    },
  },
});

export const currentPasswordFormValues = (state: RootState) => state.twoFactorAuth.changePasswordFormValues;
export const { setChangePasswordFormValues } = twoFactorAuthSlice.actions;
export default twoFactorAuthSlice.reducer;
