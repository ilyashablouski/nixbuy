import { IOwner } from '@/types/products/products';

export interface ICategory {
  id: number;
  title: string;
  url: string;
  description: string | null;
  metaDescription: string;
  metaKeywords: string;
  metaTitle: string;
  headerImage: string | null;
  icon: string | null;
  filters: IFilter[] | [];
}

export interface ICategoryItem {
  id: number;
  title: string;
  url: string;
}

export interface IFilter {
  id: number;
  title: string;
  customFields?: ICustomField[];
  FilterGroupsModel?: {
    description1: string | null;
    description2: string | null;
  };
}

export interface ICustomFieldOption {
  id: number;
  label: string;
}

export interface ICustomField {
  id: number | string;
  instructions?: string;
  label: string;
  required: boolean | null;
  type?: 'input' | 'radioButton' | 'select';
  value?: string;
  options?: ICustomFieldOption[];
}

export type TSubcategoryFilterType = "range" | "button";

export interface ISubcategoryFilter {
  categoryId: number;
  description: string;
  filterId: number;
  id: number;
  isActive: boolean;
  maxValue: number | null;
  minValue: number | null;
  name: string;
  options?: string[] | null;
  sortOrder?: number | null;
  type: TSubcategoryFilterType;
  unit: string | null;
}

export interface IAnnouncementForm {
  images: File[];
  name: string;
  category: string;
  filter: string;
  customFields: IAnnouncementCustom[];
  filterValues: IAnnouncementSubcategoryFilters;
  price: string;
  description: string;
  postPurchaseMessage: string;
  autoDelivery: boolean;
  inventory: string[];
  stockQuantity: number;
}

export interface IEditAnnouncementForm {
  images: File[];
  name: string;
  category: string;
  filter: string;
  customFields: ICustomField[];
  filterValues?: IAnnouncementSubcategoryFilters;
  price: string;
  description: string;
  postPurchaseMessage: string;
  autoDelivery: boolean;
  inventory: string[];
  stockQuantity: number;
}

export interface IEditAnnouncement {
  id: number;
  files: File[];
  title: string;
  description: string;
  price: string;
  filterId?: number;
  categoryId?: number;
  customFields: ICustomField[];
  filterValues: IAnnouncementSubcategoryFilters;
  postPurchaseMessage?: string;
  autoDelivery?: boolean;
  inventory?: string[];
  stockQuantity?: number;
}

export interface ICreateAnnouncement {
  title: string;
  description: string;
  price: string;
  pricingId?: number;
  filterItem?: IFilter;
  categoryItem?: ICategoryItem;
  customFields: IAnnouncementCustom[];
  filterValues: IAnnouncementSubcategoryFilters;
  files: File[];
  postPurchaseMessage?: string;
  autoDelivery?: boolean;
  inventory?: string[];
  stockQuantity?: number;
}

export interface IFilteredAnnouncement {
  categoryId: number;
  description: string;
  filterId: number;
  id: number;
  image: string;
  metaDescription: string;
  metaKeywords: string;
  metaTitle: string;
  ownerId: number;
  owner: IOwner;
  price: number;
  pricingId: number | null;
  status: string;
  title: string;
  promotionType: string;
  isPinned: boolean;
  isHighlighted: boolean;
  isPromotionActive: boolean;
  promotionTimeLeft: number;
}

interface IAnnouncementCustom {
  value: string;
  optionId: number;
  customFieldId?: number;
}

export interface IAnnouncementSubcategoryFilters {
  button?: {
    categoryFilterId?: number;
    label?: string;
    stringValue?: string | null;
  };
  ranges?: {
    categoryFilterId?: number;
    label?: string;
    numberValue?: string;
    minValue?: number;
    maxValue?: string;
  }[]
}

export interface IPlanOption {
  id: number;
  title: string;
  price: number;
}

export interface IPlanPrice {
  comment: string[];
  createdAt: string;
  entityType: string;
  id: number;
  price: number;
  updatedAt: string;
}

interface IAnnouncementInfoFilters {
  categoryFilter: {
    categoryId: number;
    description: string | null;
    filterId: number;
    id: number;
    isActive: boolean;
    maxValue: number | null;
    minValue: number | null;
    name: string;
    type: TSubcategoryFilterType;
  };
  categoryFilterId: number;
  id: number;
  maxValue: number | null;
  minValue: number | null;
  numberValue: number | null;
  productId: number;
  stringValue: string | null;
}

export interface IAnnouncementInfo {
  category: ICategoryItem;
  categoryId: number;
  chatId: null;
  customFields: {
    id: number;
    label: string;
    instructions: string;
    required: boolean | null;
    value: string;
  }[];
  filterValues?: IAnnouncementInfoFilters[];
  description: string;
  filter: IFilter;
  filterId: number;
  id: number;
  image: string;
  metaDescription: string;
  metaKeywords: string;
  metaTitle: string;
  owner: IOwner;
  ownerId: number;
  price: number;
  sellerAmount: number;
  purchaseDetails: any;
  purchaseStatus: boolean;
  status: string;
  title: string;
  canEdit: boolean | null;
  canBuy: boolean | null;
  postPaymentMessage?: string;
  autoDelivery?: boolean;
  inventory?: string[];
  stockQuantity?: number;
  actualQuantity?: number;
}

export interface IAnnouncementsParams {
  filterId?: number;
  categoryIds?: string[];
  customFieldId?: number;
  customFields?: string[];
  filterCriteria?: any[];
  optionId?: number[];
  valueFrom?: number;
  valueTo?: number;
  count?: boolean;
}
