import { AxiosResponse } from 'axios';

import { request } from '@/api';
import { API_PATHS } from '@/api/API_PATHS';
import { GetMyProductEnum, IProductResp } from '@/types/products/products';

export const getProductsReq = (
  type: GetMyProductEnum,
  accessToken: string,
): Promise<AxiosResponse<IProductResp>> => {
  return request({
    method: 'GET',
    url: API_PATHS.products.get(type),
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
};

export const getMySales = (
  accessToken: string,
): Promise<AxiosResponse> => {
  return request({
    method: 'GET',
    url: API_PATHS.products.getSales,
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
};

export const getMyPurchases = (
  accessToken: string,
): Promise<AxiosResponse> => {
  return request({
    method: 'GET',
    url: API_PATHS.products.getPurchases,
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
};
