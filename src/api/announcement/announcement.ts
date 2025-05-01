import { AxiosResponse } from "axios"

import { API_PATHS } from "../API_PATHS"
import { getServerToken } from "../token/token";
import { request } from "../utils"
import { ICreateAnnouncement } from "@/app/create-announcement/types"

const respTokens = await getServerToken();
const { accessToken } = respTokens.data;

export const createFreeAnnouncement = (data: ICreateAnnouncement, signal?: AbortSignal): Promise<AxiosResponse<any>> => {

  const filterId = data.filterItem?.id && String(data.filterItem.id);
  const categoryId = String(data.categoryItem?.id);

  const customFields = JSON.stringify(data.customFields.map((field) => ({ ...field, value: 0 })));

  const formData = new FormData();

  formData.append("title", data.title);
  formData.append("description", data.description);
  formData.append("price", data.price);
  if (filterId) {
    formData.append("filterId", filterId);
  }
  formData.append("categoryId", categoryId);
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

export const getAnnouncementInfo = (id: string, signal?: AbortSignal): Promise<AxiosResponse<any>> => {
  return request({
    method: 'GET',
    url: API_PATHS.announcement.getById(id),
    signal
  })
}