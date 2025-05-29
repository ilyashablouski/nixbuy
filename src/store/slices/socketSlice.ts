import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Socket } from "socket.io-client";

import { RootState } from "@/store";

interface IInitialState {
  socket: Socket | null;
}

const initialState: IInitialState = {
    socket: null,
};

export const socketSlice = createSlice({
  name: "socket",
  initialState,
  reducers: {
    setSocket(state, action: PayloadAction<any>) {
      state.socket = action.payload;
    },
  },
});

export const selectSocket = (state: RootState) => state.socket.socket;

export const { setSocket } = socketSlice.actions;
