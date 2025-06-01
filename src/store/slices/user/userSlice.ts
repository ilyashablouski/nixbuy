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
    rating: '0',
    reviews: [],
    isTelegramNotificationsEnabled: false,
    isTwoFactorAuthenticationEnabled: false,
    createdAt: '',
    telegramId: undefined,
    telegramUsername: undefined,
    telegramFirstName: undefined,
    telegramLastName: undefined,
    telegramPhotoUrl: undefined,
  },
};

interface ITelegramUserData {
  telegramId?: number;
  telegramUsername?: string;
  telegramFirstName?: string;
  telegramLastName?: string;
  telegramPhotoUrl?: string;
}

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

    updateTelegramUserData(state, action: PayloadAction<ITelegramUserData>) {
      if (state.user) {
        state.user.telegramId = action.payload.telegramId;
        state.user.telegramUsername = action.payload.telegramUsername;
        state.user.telegramFirstName = action.payload.telegramFirstName;
        state.user.telegramLastName = action.payload.telegramLastName;
        state.user.telegramPhotoUrl = action.payload.telegramPhotoUrl;
      }
    },
  },
});

export const authedUser = (state: RootState) => state.user.user;
export const selectUser = (state: RootState) => state.user.user;

export const {
  setUser,
  resetUser,
  updateUserAvatar,
  setTwoFactorAuthenticationEnabled,
  updateTelegramSettings,
  updateTelegramUserData,
} = userSlice.actions;

export default userSlice.reducer;
