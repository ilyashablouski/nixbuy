import { AxiosResponse } from 'axios';

import { request } from '@/api';
import { API_PATHS } from '@/api/API_PATHS';

//Todo: finish after correct avatar endpoint
export const updateUserAvatarReq = (data: FormData): Promise<AxiosResponse> => {
  return request({
    method: 'PUT',
    ...(process.env.NODE_ENV === 'development' && {
      baseURL: 'http://localhost:3000/',
    }),
    url: API_PATHS.user.updateAvatar,
    data,
    headers: {
      'Content-Type': 'multipart/form-data',
      // ToDo: добавить авторизационный токен, если требуется
      // 'Authorization': `Bearer ${accessToken}`
    },
  });
};
