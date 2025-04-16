import { createSlice, PayloadAction } from "@reduxjs/toolkit";

import { RootState } from "@/store";

interface IInitialState {
  withdrawPrice: string;
}

const initialState: IInitialState = {
  withdrawPrice: "",
};

export const paymentsSlice = createSlice({
  name: "payments",
  initialState,
  reducers: {
    setWithdrawPrice(state, action: PayloadAction<string>) {
      state.withdrawPrice = action.payload;
    }
  },
});

export const selectWithdrawPrice = (state: RootState) => state.payments.withdrawPrice;

export const { setWithdrawPrice } = paymentsSlice.actions;

export default paymentsSlice.reducer;
