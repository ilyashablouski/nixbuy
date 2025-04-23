import { AxiosResponse } from "axios"

import { API_PATHS } from "../API_PATHS"
import { getServerToken } from "../inde";
import { request } from "../utils"
import { ICreateAnnouncement } from "@/app/create-announcement/types"

const respTokens = await getServerToken();
const { accessToken } = respTokens.data;

export const createFreeAnnouncement = (data: ICreateAnnouncement, signal?: AbortSignal): Promise<AxiosResponse<any>> => {
  
  const customFields = JSON.stringify(data.customFields);
  const formData = new FormData();

  formData.append("title", data.title);
  formData.append("description", data.description);
  formData.append("price", data.price);
  // TODO: выборка фильтров
  // formData.append("filterId", data.filterId);
  formData.append("categoryId", data.categoryId);
  // TODO: что это за поле
  formData.append("customFields", customFields);

  data.files.forEach((file) => {
    formData.append("files", file);
  })

  return request({
    method: 'POST',
    url: API_PATHS.announcement.createFree,
    data: formData,
    signal,
    headers: {
      Authorization: `Bearer ${accessToken}`
    }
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