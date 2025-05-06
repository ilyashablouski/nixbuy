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
}

export interface ICustomFieldOption {
  id: number;
  label: string;
}

export interface ICustomField {
  id: number;
  instructions?: string;
  label: string;
  required: boolean | null;
  type: "input" | "radioButton" | "select";
  options?: ICustomFieldOption[];
}

export interface IAnnouncementForm {
  images: File[];
  name: string;
  category: string;
  filter: string;
  customFields: IAnnouncementCustom[];
  price: string;
  description: string;
}

export interface ICreateAnnouncement {
  title: string;
  description: string;
  price: string;
  filterItem?: IFilter;
  categoryItem?: ICategoryItem;
  customFields: IAnnouncementCustom[];
  files: File[];
}

interface IAnnouncementCustom {
  value: string;
  optionId: number;
  customFieldId?: number;
}

type TPlan = "free" | "3 days" | "7 days" | "1 top";

export interface IPlanOption {
  title: TPlan;
  price: string;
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
  description: string;
  filter: IFilter;
  filterId: number;
  id: number;
  image: string; 
  metaDescription: string;
  metaKeywords: string;
  metaTitle: string;
  owner: {
    name: string;
    id: number;
    avatar: null | string;
    online: boolean;
    nameShort: string;
    createdAt: string;
    rating: string;
  };
  ownerId: number;
  price: number;
  purchaseDetails: any;
  purchaseStatus: boolean;
  status: string;
  title: string;
}