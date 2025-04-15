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
    updateUserAvatar(state, action: PayloadAction<IUserRespData>) {
      if (state.user) {
        state.user.avatar = action.payload.avatar;
      }
    },

    setTwoFactorAuthenticationEnabled(state, action: PayloadAction<boolean>) {
      if (state.user) {
        state.user.isTwoFactorAuthenticationEnabled = action.payload;
      }
    },

    //Todo: remove if not neaded
    // updateTelegramSettings(state, action: PayloadAction<IUpdateTelegramNotificationsData>) {
    //   if (state.user) {
    //     state.user.telegramNickname = action.payload.telegramNickname;
    //     state.user.telegramNotificationsEnabled = action.payload.telegramNotificationsEnabled;
    //   }
    // },
  },
});

export const authedUser = (state: RootState) => state.user.user;

export const { setUser, resetUser, updateUserAvatar, setTwoFactorAuthenticationEnabled } =
  userSlice.actions;

export default userSlice.reducer;
