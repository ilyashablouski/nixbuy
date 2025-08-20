import { AxiosResponse } from 'axios';

import { request } from '@/api';
import { API_PATHS } from '@/api/API_PATHS';
import { IConstantsResp } from '@/types/platform/constants';

export const getCommissionPercent = (): Promise<AxiosResponse<IConstantsResp>> => {
  return request({
    method: 'GET',
    url: API_PATHS.platform.getCommissionPercent,
  });
};
