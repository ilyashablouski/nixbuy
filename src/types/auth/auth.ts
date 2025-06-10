import { IRespSkillet } from '@/types/common';
import { IUserReviewDTO } from '@/types/user/user';

export interface ICreateUserReqData {
  name: string;
  email: string;
  password: string;
  captchaToken: string;
  referralCode?: string;
}

export interface ICheckActivationAccountReqData {
  email: string;
  code: string;
}

export interface ILogInUserReqData {
  login: string;
  password: string;
  //Not required if 2fa is enabled
  captchaToken?: string;
  code?: string;
}

export interface IGetRecoveryPasswordCode {
  email: string;
}

export interface IGetRecoveryPasswordData {
  email: string;
  code: number;
}

export interface ISetRecoveryPasswordData {
  newPassword: string;
}

export interface IUserRespDTO extends IRespSkillet {
  ok: boolean;
  data: IUserRespData;
}

export interface ILogInUserResp {
  refreshToken: string;
  accessToken: string;
  user: IUserRespData;
}

export interface IRespIf2faEnabled {
  twoFactorAuthenticationRequired?: boolean;
}

export interface IRecoveryPasswordTokens {
  refreshToken: string;
  accessToken: string;
}

export interface IRecoveryPasswordResp {
  data: IRecoveryPasswordTokens;
  message: string;
  ok: boolean;
}

export interface IUserRespData {
  id: number;
  name: string;
  email: string;
  avatar: string | null;
  shortName: string;
  balance: number;
  createdAt: string;
  rating: string;
  reviews: Array<IUserReviewDTO> | [];
  isTelegramNotificationsEnabled: boolean;
  isTwoFactorAuthenticationEnabled: boolean;
  telegramId?: string | null;
  telegramUsername?: string | null;
}

export interface ITwoFactorAuthCodeData {
  twoFactorAuthenticationCode: string;
}

export interface ITwoFactorAuthCodeResp {
  ok: boolean;
  message: string;
}

export interface ICredentials {
  login: string;
  password: string;
  captchaToken?: string;
}

export interface IChangePasswords {
  oldPassword: string;
  newPassword: string;
}

export interface ErrorResponse {
  statusCode: number;
  error: string;
  message: string;
}
