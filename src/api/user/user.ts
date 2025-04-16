import { AxiosResponse } from 'axios';

import { request } from '@/api';
import { API_PATHS } from '@/api/API_PATHS';
import { IUserRespData } from '@/types/auth/auth';
import { IUpdateTelegramNotificationsData } from '@/types/user/user';

export const getUserProfileReq = (accessToken: string): Promise<AxiosResponse<IUserRespData>> => {
  return request({
    method: 'GET',
    url: API_PATHS.user.getUserProfile,
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
};

export const updateUserAvatarReq = (data: FormData, accessToken: string): Promise<AxiosResponse> => {
  return request({
    method: 'PUT',
    url: API_PATHS.user.updateAvatar,
    data,
    headers: {
      Authorization: `Bearer ${accessToken}`,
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
