export interface ICategory {
    id: number,
    title: string,
    url: string
}

export interface IFilter {
    id: number,
    title: string
}

export interface IAnnouncementForm {
    images: File[],
    name: string,
    category: string,
    filter: string,
    price: string,
    priceForUsers: string,
    description: string
}

export interface ICreateAnnouncement {
  title: string,
  description: string,
  price: string,
  filterId?: string,
  categoryId: string,
  customFields: IAnnouncementCustom[],
  files: File[],
}

interface IAnnouncementCustom {
  value: number, 
  optionId: number, 
  customFieldId?: number
}

type TPlan = "free" | "3 days" | "7 days" | "1 top";

export interface IPlanOption {
    title: TPlan;
    price: string;
}