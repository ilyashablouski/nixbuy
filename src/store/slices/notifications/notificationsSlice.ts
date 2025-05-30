import { createSlice, PayloadAction } from "@reduxjs/toolkit";

import { RootState } from "@/store";
import { INotification } from "@/types/notifications";

interface IInitialState {
  notifications: INotification[] | null;
}

const initialState: IInitialState = {
  notifications: null,
};

export const notificationsSlice = createSlice({
  name: "notifications",
  initialState,
  reducers: {
    setNotifications(state, action: PayloadAction<INotification[] | null>) {
      state.notifications = action.payload;
    },
  },
});

export const selectNotifications = (state: RootState) => state.notifications.notifications;

export const { setNotifications } = notificationsSlice.actions;