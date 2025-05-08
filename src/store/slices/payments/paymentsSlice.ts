import { createSlice, PayloadAction } from '@reduxjs/toolkit';

import { RootState } from '@/store';

interface IInitialState {
  withdrawPrice: string;
  isPaymentPortal: boolean;
  paymentPath: string;
}

const initialState: IInitialState = {
  withdrawPrice: '',
  isPaymentPortal: false,
  paymentPath: '',
};

export const paymentsSlice = createSlice({
  name: 'payments',
  initialState,
  reducers: {
    setWithdrawPrice(state, action: PayloadAction<string>) {
      state.withdrawPrice = action.payload;
    },
    setIsPaymentPortal(state, action: PayloadAction<boolean>) {
      state.isPaymentPortal = action.payload;
    },
    setPaymentPath(state, action: PayloadAction<string>) {
      state.paymentPath = action.payload;
    },
  },
});

export const selectWithdrawPrice = (state: RootState) => state.payments.withdrawPrice;
export const isPaymentPortal = (state: RootState) => state.payments.isPaymentPortal;

export const { setWithdrawPrice, setIsPaymentPortal, setPaymentPath } = paymentsSlice.actions;

export default paymentsSlice.reducer;
