export interface ITopUpPayload {
  amount: number;
  returnUrl: string;
}

export type TPaymentTypes = "top-up" | "withdraw";
export type TOperationTypes = "payment" | "payout";
export type TPayMethods =
  "cryptomus" |
  "tome" |
  "paykeeper" |
  "paypalych" |
  "freekassa" |
  "heleket" |
  "morune" |
  "overpay" |
  "one-payment" | 
  "antilopay";

export interface IPaymentMethods {
  commission: number;
  createdAt: string;
  id: number;
  name: string;
  operationType: TOperationTypes;
  subMethods: any[];
  type: TPayMethods;
  updatedAt: string;
  url: string;
}

export type TCommissionAndType = Pick<IPaymentMethods, "commission" | "type">;