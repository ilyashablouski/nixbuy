export interface IUpdateProfileData {
  oldPassword?: string;
  newPassword?: string;
  avatar?: string;
}

export interface IUserReviewDTO {
  id: number;
  productId: number;
  starsCount: number;
  text: string;
  userId: number;
  createdAt: string;
  updatedAt: string;
  product: {
    title: string;
    id: number;
  };
  user: {
    name: string;
    id: number;
    avatar: null | string;
    online: boolean;
    nameShort: string;
  };
}

//Todo: remove if not needed
export interface IUpdateTelegramNotificationsData {
  telegramNickname: string;
  telegramNotificationsEnabled: boolean;
}
