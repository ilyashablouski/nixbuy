import { createSlice, PayloadAction } from '@reduxjs/toolkit';

import { IAnnouncementInfo } from '@/app/create-announcement/types';
import { PAYMENT_PATHS } from '@/components/Payment/components/constants/PAYMENT_PATHS';
import { RootState } from '@/store';

interface IInitialState {
  currentProduct: IAnnouncementInfo | null;
  isInsuranceSelected: boolean;
  isOperatorCheckSelected: boolean;
  isPurchaseTimerStarted: boolean;
  withdrawPrice: string;
  isPaymentPortal: boolean;
  paymentPath: string;
  totalPrice: number;
}

const initialState: IInitialState = {
  currentProduct: null,
  isInsuranceSelected: false,
  isOperatorCheckSelected: false,
  isPurchaseTimerStarted: false,
  withdrawPrice: '',
  isPaymentPortal: false,
  paymentPath: PAYMENT_PATHS.payment,
  totalPrice: 0,
};

export const paymentsSlice = createSlice({
  name: 'payments',
  initialState,
  reducers: {
    setCurrentProduct(state, action: PayloadAction<IAnnouncementInfo>) {
      state.currentProduct = action.payload;
    },
    setIsInsuranceSelected(state, action: PayloadAction<boolean>) {
      state.isInsuranceSelected = action.payload;
    },
    setIsOperatorCheckSelected(state, action: PayloadAction<boolean>) {
      state.isOperatorCheckSelected = action.payload;
    },
    setIsPurchaseTimerStarted(state, action: PayloadAction<boolean>) {
      state.isPurchaseTimerStarted = action.payload;
    },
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

export const selectIsInsuranceSelected = (state: RootState) => state.payments.isInsuranceSelected;
export const selectIsOperatorCheckSelected = (state: RootState) => state.payments.isOperatorCheckSelected;
export const selectIsPurchaseTimerStarted = (state: RootState) => state.payments.isPurchaseTimerStarted;
export const selectCurrentProduct = (state: RootState) => state.payments.currentProduct;
export const selectWithdrawPrice = (state: RootState) => state.payments.withdrawPrice;
export const isPaymentPortal = (state: RootState) => state.payments.isPaymentPortal;
export const currentPaymentPath = (state: RootState) => state.payments.paymentPath;
export const currentTotalPrice = (state: RootState) => state.payments.totalPrice;

export const {
  setWithdrawPrice,
  setIsPaymentPortal,
  setPaymentPath,
  resetPaymentPath,
  setTotalPrice,
  setIsInsuranceSelected,
  setIsOperatorCheckSelected,
  setIsPurchaseTimerStarted,
  setCurrentProduct
} = paymentsSlice.actions;

export default paymentsSlice.reducer;
