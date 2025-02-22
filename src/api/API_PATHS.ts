export const API_PATHS = {
    categories: (searchString?: string) => `/api/v1/categories?isMain=true${searchString ? `&search=${searchString}` : ''}`
}