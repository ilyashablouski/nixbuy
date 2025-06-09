import { AxiosResponse } from 'axios';

import { request } from '@/api';
import { API_PATHS } from '@/api/API_PATHS';

export const getMyProductsReq = (accessToken: string): Promise<AxiosResponse<any>> => {
  return request({
    method: 'GET',
    url: API_PATHS.product.getMyProducts,
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
};

export const getMyPurchasedProductsReq = (accessToken: string): Promise<AxiosResponse<any>> => {
  return request({
    method: 'GET',
    url: API_PATHS.product.getMyPurchasedProducts,
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
};
