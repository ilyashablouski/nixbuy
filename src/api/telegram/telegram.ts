import { AxiosResponse } from 'axios';

import { request } from '@/api';
import { API_PATHS } from '@/api/API_PATHS';
import { ITelegramUserData } from '@/types/telegram/telegram';

export const telegramVerifyReq = (
  userData: ITelegramUserData,
  accessToken: string,
): Promise<AxiosResponse<ITelegramUserData>> => {
  return request({
    method: 'POST',
    data: userData,
    url: API_PATHS.telegram.verify,
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
};

export const disconnectTelegramReq = (accessToken: string): Promise<AxiosResponse<ITelegramUserData>> => {
  return request({
    method: 'POST',
    url: API_PATHS.telegram.disconnect,
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
};
