export interface ICategory {
    id: number,
    title: string,
    url: string
}

export interface IFilter {
    id: number,
    title: string
}

export interface IAnnouncement {
    images: [],
    name: string,
    category: string,
    subcategory1: string,
    subcategory2: string,
    price: string,
    priceForUsers: string,
    description: string
}

type TPlan = "free" | "3 days" | "7 days" | "1 top";

export interface IPlanOption {
    title: TPlan;
    price: string;
}