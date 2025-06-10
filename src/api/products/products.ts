import { AxiosResponse } from 'axios';

import { request } from '@/api';
import { API_PATHS } from '@/api/API_PATHS';
import { IProductResp, ProductsEnums } from '@/types/products/products';

export const getProductsReq = (
  type: ProductsEnums,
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
