import { createSlice, PayloadAction } from '@reduxjs/toolkit';

import { PAYMENT_PATHS } from '@/components/Payment/components/constants/PAYMENT_PATHS';
import { RootState } from '@/store';

interface IInitialState {
  withdrawPrice: string;
  isPaymentPortal: boolean;
  paymentPath: string;
  totalPrice: number;
}

const initialState: IInitialState = {
  withdrawPrice: '',
  isPaymentPortal: false,
  paymentPath: PAYMENT_PATHS.payment,
  totalPrice: 0,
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
    resetPaymentPath(state) {
      state.paymentPath = PAYMENT_PATHS.payment;
    },
    setTotalPrice(state, action: PayloadAction<number>) {
      state.totalPrice = action.payload;
    },
  },
});

export const selectWithdrawPrice = (state: RootState) => state.payments.withdrawPrice;
export const isPaymentPortal = (state: RootState) => state.payments.isPaymentPortal;
export const currentPaymentPath = (state: RootState) => state.payments.paymentPath;
export const currentTotalPrice = (state: RootState) => state.payments.totalPrice;

export const { setWithdrawPrice, setIsPaymentPortal, setPaymentPath, resetPaymentPath, setTotalPrice } =
  paymentsSlice.actions;

export default paymentsSlice.reducer;
