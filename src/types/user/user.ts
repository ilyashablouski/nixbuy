export interface IUpdateProfileData {
  oldPassword?: string;
  newPassword?: string;
  avatar?: string;
}

export interface IUpdateTelegramNotificationsData {
  telegramNickname: string;
  telegramNotificationsEnabled: boolean;
}
