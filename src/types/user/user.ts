import { IUserRespData } from '@/types/auth/auth';

export interface IUserProfileRespData extends IUserRespData {}

export interface IUpdateProfileData {
  oldPassword?: string;
  newPassword?: string;
  avatar?: string;
}

export interface IUpdateTelegramNotificationsData {
  telegramNickname: string;
  telegramNotificationsEnabled: boolean;
}
