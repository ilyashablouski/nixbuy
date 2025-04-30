export interface ICategory {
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
  categoryItem?: ICategory;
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