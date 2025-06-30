import { createSlice, PayloadAction } from '@reduxjs/toolkit';

import { RootState } from '@/store';
import { IUserRespData } from '@/types/auth/auth';

interface IInitialState {
  user: IUserRespData | null;
}

const initialState: IInitialState = {
  user: {
    id: NaN,
    name: '',
    email: '',
    shortName: '',
    avatar: null,
    balance: 0,
    createdAt: '',
    rating: '0',
    reviews: [],
    isTelegramNotificationsEnabled: false,
    isTwoFactorAuthenticationEnabled: false,
    telegramId: null,
    telegramUsername: null,
  },
};

export const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setUser(state, action: PayloadAction<IUserRespData>) {
      state.user = action.payload;
    },
    resetUser(state) {
      state.user = null;
    },
    updateUserAvatar(state, action: PayloadAction<string>) {
      if (state.user) {
        state.user.avatar = action.payload;
      }
    },
    updateUserBalance(state, action: PayloadAction<number>) {
      if (state.user) {
        state.user.balance = action.payload;
      }
    },

    setTwoFactorAuthenticationEnabled(state, action: PayloadAction<boolean>) {
      if (state.user) {
        state.user.isTwoFactorAuthenticationEnabled = action.payload;
      }
    },

    updateTelegramSettings(state, action: PayloadAction<boolean>) {
      if (state.user) {
        state.user.isTelegramNotificationsEnabled = action.payload;
      }
    },
  },
});

export const authedUser = (state: RootState) => state.user.user;
export const selectUser = (state: RootState) => state.user.user;
export const selectUserBalance = (state: RootState) => state.user.user?.balance;

export const {
  setUser,
  resetUser,
  updateUserAvatar,
  setTwoFactorAuthenticationEnabled,
  updateTelegramSettings,
  updateUserBalance,
} = userSlice.actions;

export default userSlice.reducer;
