import { AxiosResponse } from "axios"

import { API_PATHS } from "../API_PATHS"
import { request } from "../utils"
import { ICreateAnnouncement } from "@/app/create-announcement/types"

export const createFreeAnnouncement = (data: ICreateAnnouncement, signal?: AbortSignal): Promise<AxiosResponse<any>> => {
    return request({
        method: 'POST',
        url: API_PATHS.announcement.createFree,
        data,
        signal
    })
}

export const createPaidAnnouncement = (data: ICreateAnnouncement, signal?: AbortSignal): Promise<AxiosResponse<any>> => {
  return request({
      method: 'POST',
      url: API_PATHS.announcement.createPaid,
      data,
      signal
  })
}