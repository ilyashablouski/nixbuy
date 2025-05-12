import { AxiosResponse } from "axios"

import { API_PATHS } from "../API_PATHS"
import { request } from "../utils"

export const getPricing = (): Promise<AxiosResponse> => {
  return request({
    method: 'GET',
    url: API_PATHS.pricing.get,
  })
}