import { createSlice, PayloadAction } from '@reduxjs/toolkit';

import { IAnnouncementInfo } from '@/app/create-announcement/types';
import { PAYMENT_PATHS } from '@/components/Payment/components/constants/PAYMENT_PATHS';
import { RootState } from '@/store';

interface IInitialState {
  currentProduct: IAnnouncementInfo | null;
  isInsuranceSelected: boolean;
  isOperatorCheckSelected: boolean;
  isPurchaseProcess: boolean;
  isPurchaseTimerStarted: boolean; //24h timer
  isConfirmPurchaseTimerStarted: boolean; //7 days timer
  endDateTimeFromServer: string | null; //time from server
  withdrawPrice: number;
  isPaymentPortal: boolean;
  paymentPath: string;
  totalPrice: number;
}

const initialState: IInitialState = {
  currentProduct: null,
  isInsuranceSelected: false,
  isOperatorCheckSelected: false,
  isPurchaseProcess: false,
  isPurchaseTimerStarted: false,
  isConfirmPurchaseTimerStarted: false,
  endDateTimeFromServer: null,
  withdrawPrice: 0,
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
    setIsPurchaseProcess(state, action: PayloadAction<boolean>) {
      state.isPurchaseProcess = action.payload;
    },
    setIsConfirmPurchaseTimerStarted(state, action: PayloadAction<boolean>) {
      state.isConfirmPurchaseTimerStarted = action.payload;
    },
    setEndDateTimeFromServer(state, action: PayloadAction<string | null>) {
      state.endDateTimeFromServer = action.payload;
    },
    setWithdrawPrice(state, action: PayloadAction<number>) {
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
export const selectIsPurchaseProcess = (state: RootState) => state.payments.isPurchaseProcess;
export const selectIsPurchaseTimerStarted = (state: RootState) => state.payments.isPurchaseTimerStarted;
export const selectIsConfirmPurchaseTimerStarted = (state: RootState) =>
  state.payments.isConfirmPurchaseTimerStarted;
export const selectCurrentProduct = (state: RootState) => state.payments.currentProduct;
export const selectEndDateTimeFromServer = (state: RootState) => state.payments.endDateTimeFromServer;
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
  setIsPurchaseProcess,
  setIsPurchaseTimerStarted,
  setIsConfirmPurchaseTimerStarted,
  setEndDateTimeFromServer,
  setCurrentProduct,
} = paymentsSlice.actions;

export default paymentsSlice.reducer;
