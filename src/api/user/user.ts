import { AxiosResponse } from 'axios';

import { request } from '@/api';
import { API_PATHS } from '@/api/API_PATHS';
import { IUpdateTelegramNotificationsData, IUserProfileRespData } from '@/types/user/user';

export const getUserProfileReq = (
  id: string,
  accessToken: string,
): Promise<AxiosResponse<IUserProfileRespData>> => {
  return request({
    method: 'GET',
    url: API_PATHS.user.getUserById(id),
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
};

//Todo: finish after correct avatar endpoint
export const updateUserAvatarReq = (data: FormData, accessToken: string): Promise<AxiosResponse> => {
  console.log('accessToken', accessToken);
  return request({
    method: 'PUT',
    url: API_PATHS.user.updateAvatar,
    data,
    headers: {
      'Content-Type': 'multipart/form-data',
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
