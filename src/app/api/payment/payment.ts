import { AxiosResponse } from 'axios';

import { request } from '@/api';
import { API_PATHS } from '@/api/API_PATHS';
import { ITopUpPayload } from '@/app/finances/types';

export const getPaymentMethods = (
  type: "payment" | "payout",
  accessToken: string,
): Promise<AxiosResponse> => {
  return request({
    method: 'GET',
    url: API_PATHS.payment.getMethods(type),
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
};

export const topUpWallet = (
  type: string,
  data: ITopUpPayload,
  accessToken: string,
): Promise<AxiosResponse> => {
  return request({
    method: 'POST',
    url: API_PATHS.payment.topUp(type),
    data,
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
};

export const withdrawWallet = (
  type: string,
  data: any,
  accessToken: string,
): Promise<AxiosResponse> => {
  return request({
    method: 'POST',
    url: API_PATHS.payment.withdraw(type),
    data,
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
};
