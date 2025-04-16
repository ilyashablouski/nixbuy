export interface IUpdateProfileData {
  oldPassword?: string;
  newPassword?: string;
  avatar?: string;
}

//Todo: remove if not needed
export interface IUpdateTelegramNotificationsData {
  telegramNickname: string;
  telegramNotificationsEnabled: boolean;
}
