//Todo: change to a real data statusText from api
export const productStatuses = {
  pending: 'В пути',
  approved: 'Куплен',
  rejected: 'Отменен',
};

export enum GetMyProductEnum {
  MySales = 'my_sales',
  MyPurchases = 'my_purchases',
}

//Todo: remove if not needed
/*export enum ProductsEnums {
  ALL = 'all',
  MY_PRODUCTS = 'my_products',
  MY_PURCHASE = 'my_purchase',
}*/

//Todo: change when a new data approved
// export interface IProduct {
//   id: number;
//   title: string;
//   description: string;
//   image: string;
//   price: number;
//   ownerId: number;
//   metaTitle: string;
//   metaDescription: string;
//   metaKeywords: string;
//   filterId: number | null;
//   categoryId: number;
//   status: keyof typeof productStatuses;
//   pricingId: null;
// }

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
  createdAt: string;
  //Todo: change from any to type from server
  confirmation: any | null;
  owner: IOwner;
  transactionStatus: {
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
