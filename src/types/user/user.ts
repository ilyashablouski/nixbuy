import { IUserRespData } from '@/types/auth/auth';

export interface IUserProfileRespData extends IUserRespData {
  //ToDo: this fields need to be get from backend but not implemented yet
  reviews: Array<any> | [];
  telegramNickname: string | null;
  telegramNotificationsEnabled: boolean;
}

export interface IUpdateProfileData {
  oldPassword?: string;
  newPassword?: string;
  avatar?: string;
}

export interface IUpdateTelegramNotificationsData {
  telegramNickname: string;
  telegramNotificationsEnabled: boolean;
}
