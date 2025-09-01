import { AxiosResponse } from "axios"

import { API_PATHS } from "../API_PATHS"
import { request } from "../utils"
import { ISubcategoryFilter } from "@/app/create-announcement/types"
import { IMainCategoriesSearchRes } from "@/types/categories"

export const getMainSearchCategories = (searchString?: string | null, isMain = true, signal?: AbortSignal): Promise<AxiosResponse<IMainCategoriesSearchRes>> => {
  return request({
    method: 'GET',
    url: API_PATHS.categories(searchString, isMain),
    signal
  })
}

export const getCategoryInfo = (url: string, signal?: AbortSignal): Promise<AxiosResponse> => {
  return request({
    method: 'GET',
    url: API_PATHS.getCategoryInfo(url),
    signal
  })
}

export const getSubcategoryFilters = (categoryId: number, filterId: number, accessToken?: string, signal?: AbortSignal): Promise<AxiosResponse<ISubcategoryFilter[]>> => {
  const config: any = {
    method: 'GET',
    url: API_PATHS.getSubcategoryFilters(categoryId, filterId),
    signal
  }

  if (accessToken) {
    config.headers = {
      Authorization: `Bearer ${accessToken}`
    }
  }

  return request(config)
}
