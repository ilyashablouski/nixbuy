import { createSlice, PayloadAction } from '@reduxjs/toolkit';

import { RootState } from '@/store';
import { IUserRespData } from '@/types/auth/auth';
import { IUpdateTelegramNotificationsData } from '@/types/user/user';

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
    //ToDo: this fields need to be get from backend but not implemented yet
    telegramNickname: null,
    telegramNotificationsEnabled: false,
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
    updateTelegramSettings(state, action: PayloadAction<IUpdateTelegramNotificationsData>) {
      if (state.user) {
        state.user.telegramNickname = action.payload.telegramNickname;
        state.user.telegramNotificationsEnabled = action.payload.telegramNotificationsEnabled;
      }
    },
  },
});

export const authedUser = (state: RootState) => state.user.user;

export const { setUser, resetUser, updateUserAvatar, updateTelegramSettings } = userSlice.actions;

export default userSlice.reducer;
