import { createSlice, PayloadAction } from "@reduxjs/toolkit";

import { RootState } from "@/store";
import { IUserRespData } from "@/types/auth/auth";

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
  }
};

export const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setUser(state, action: PayloadAction<IUserRespData>) {
      state.user = action.payload;
    },
    resetUser(state) {
      state.user = null;
    },
    updateUserAvatar(state, action) {
      if(state.user) {
        state.user.avatar = action.payload
      }
    },
  },
});

export const authedUser = (state: RootState) => state.user.user;

export const { setUser, resetUser, updateUserAvatar } = userSlice.actions;

export default userSlice.reducer;
