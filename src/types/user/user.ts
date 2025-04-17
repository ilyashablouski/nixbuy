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

export interface IReferralStatsResp {
  data: {
    code: string;
    registrations: number;
    purchases: number;
    earnings: number;
  };
  ok: boolean;
}
