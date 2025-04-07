import { AxiosResponse } from 'axios';

import { request } from '@/api';
import { API_PATHS } from '@/api/API_PATHS';
import { IUpdateTelegramNotificationsData } from '@/types/user/user';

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

//Todo: finish after correct telegram endpoint
export const updateTelegramNotificationsReq = (
  data: IUpdateTelegramNotificationsData,
): Promise<AxiosResponse> => {
  return request({
    method: 'PUT',
    ...(process.env.NODE_ENV === 'development' && {
      baseURL: 'http://localhost:3000/',
    }),
    //ToDo: change endpoint after implement
    url: '/v1/api/user/notifications',
    data,
    headers: {
      'Content-Type': 'application/json',
    },
  });
};
