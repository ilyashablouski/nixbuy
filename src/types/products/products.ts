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
  filterId: number | null;
  categoryId: number;
  status: keyof typeof productStatuses;
  pricingId: null;
}

export interface IProductResp {
  data: IProduct[];
}
