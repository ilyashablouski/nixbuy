import { AxiosResponse } from 'axios';

import { request } from '@/api';
import { API_PATHS } from '@/api/API_PATHS';
import { IUserRespDTO } from '@/types/auth/auth';
import { IReferralStatsResp } from '@/types/user/user';

export const getUserProfileReq = (accessToken: string): Promise<AxiosResponse<IUserRespDTO>> => {
  return request({
    method: 'GET',
    url: API_PATHS.user.getUserProfile,
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
};

export const updateUserProfileReq = (data: FormData, accessToken: string): Promise<AxiosResponse> => {
  return request({
    method: 'PUT',
    url: API_PATHS.user.updateUserProfile,
    data,
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
};

export const updateTelegramNotificationsReq = (accessToken: string): Promise<AxiosResponse> => {
  return request({
    method: 'POST',
    url: API_PATHS.user.toggleTelegramNotifications,
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
};

export const getReferralStatsReq = (accessToken: string): Promise<AxiosResponse<IReferralStatsResp>> => {
  return request({
    method: 'GET',
    url: API_PATHS.user.getReferralStats,
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
};

export const getUserProductsReq = (id: number): Promise<AxiosResponse<any>> => {
  return request({
    method: 'GET',
    url: API_PATHS.user.getUserProducts(id),
  });
};

export const getUserByIdReq = (id: number): Promise<AxiosResponse<IUserRespDTO>> => {
  return request({
    method: 'GET',
    url: API_PATHS.user.getUserById(id),
  });
};

//Todo: change any to real data type
export const getReviewsAboutUserReq = (userId: number): Promise<AxiosResponse<any>> => {
  return request({
    method: 'GET',
    url: API_PATHS.user.getReviewsAboutUser(userId),
  });
};
