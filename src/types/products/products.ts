export enum GetMyProductEnum {
  MySales = 'my_sales',
  MyPurchases = 'my_purchases',
}

export interface IProduct {
  id: number;
  title: string;
  description: string;
  image: string;
  price: number;
  ownerId: number;
  metaTitle: string;
  metaDescription: string;
  metaKeywords: string;
  filterId: number;
  categoryId: number;
  status: string;
  pricingId: number | null;
  actualQuantity?: number;
  createdAt?: string;
  //Todo: change from any to type from server
  confirmation?: any | null;
  owner: IOwner;
  transactionStatus?: {
    status: string;
    statusText: string;
    badgeColor: string;
    actions: string[];
    canEdit: boolean;
    canDelete: boolean;
  };
}

export interface IProductResp {
  data: IProduct[];
}

export interface IOwner {
  name: string;
  id: number;
  avatar: null | string;
  rating: string;
  online: boolean;
  nameShort: string;
  reviewsCount: number;
  lastName?: string | null;
  createdAt?: string;
}
