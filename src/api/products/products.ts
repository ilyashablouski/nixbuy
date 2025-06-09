import { AxiosResponse } from 'axios';

import { request } from '@/api';
import { API_PATHS } from '@/api/API_PATHS';
import { ProductsEnums } from '@/types/products/products';

export const getProductsReq = (type: ProductsEnums, accessToken: string): Promise<AxiosResponse<any>> => {
  return request({
    method: 'GET',
    params: {
      type: 'my_products',
    },
    url: API_PATHS.products.get(type),
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
};
