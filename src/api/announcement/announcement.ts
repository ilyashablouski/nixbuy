import { AxiosResponse } from 'axios';

import { API_PATHS } from '../API_PATHS';
import { request } from '../utils';
import {
  IAnnouncementsParams,
  ICreateAnnouncement,
  IEditAnnouncement,
} from '@/app/create-announcement/types';

export const createAnnouncement = (
  data: ICreateAnnouncement,
  isFree: boolean,
  accessToken: string,
  signal?: AbortSignal,
): Promise<AxiosResponse> => {
  const filterId = data.filterItem?.id && String(data.filterItem.id);
  const categoryId = String(data.categoryItem?.id);
  const customFields = JSON.stringify(data.customFields.map((field) => ({ ...field, value: 0 })));

  const filterValues = [];

  if (data.filterValues.button?.categoryFilterId) {
    const buttonItem = {
      categoryFilterId: data.filterValues.button?.categoryFilterId,
      stringValue: data.filterValues.button?.stringValue,
    };

    filterValues.push(buttonItem);
  }

  if (data.filterValues.ranges?.length) {
    const rangesItems = data.filterValues.ranges.map((range) => ({
      categoryFilterId: range.categoryFilterId,
      numberValue: range.numberValue,
      minValue: range.minValue,
      maxValue: range.maxValue,
    }));

    filterValues.push(...rangesItems);
  }

  const pricingId = data?.pricingId && String(data?.pricingId);

  const formData = new FormData();

  formData.append('title', data.title);
  formData.append('description', data.description);
  formData.append('price', data.price);
  if (filterId) {
    formData.append('filterId', filterId);
  }
  formData.append('categoryId', categoryId);
  formData.append('customFields', customFields);
  if (filterValues.length) {
    formData.append('filterValues', JSON.stringify(filterValues));
  }
  if (pricingId) {
    formData.append('pricingId', pricingId);
  }

  data.files.forEach((file) => {
    formData.append('files', file);
  });

  if (data.postPurchaseMessage) {
    formData.append('postPaymentMessage', data.postPurchaseMessage);
  }

  if (data.autoDelivery !== undefined) {
    formData.append('autoDeliveryEnabled', String(data.autoDelivery));
  }

  // Добавляем данные инвентаря
  if (data.inventory && data.inventory.length > 0) {
    formData.append('deliveryData', data.inventory.join('\n'));
  }
  
  if (data.stockQuantity !== undefined) {
    // При создании продукта, если указано 0 - передаем 1
    const quantityToSend = data.stockQuantity === 0 ? 1 : data.stockQuantity;
    formData.append('availableQuantity', String(quantityToSend));
  }

  const url = isFree ? API_PATHS.announcement.createFree : API_PATHS.announcement.createPaid;

  return request({
    method: 'POST',
    url,
    data: formData,
    signal,
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
};

export const createPaidAnnouncement = (
  data: ICreateAnnouncement,
  accessToken: string,
  signal?: AbortSignal,
): Promise<AxiosResponse> => {
  // Используем ту же логику формирования FormData, что и в createAnnouncement
  return createAnnouncement(data, false, accessToken, signal);
};

export const editAnnouncement = (
  data: IEditAnnouncement,
  accessToken: string,
  signal?: AbortSignal,
): Promise<AxiosResponse> => {
  const customFieldsString = JSON.stringify(data.customFields);
  const formData = new FormData();

  const filterValues = [];

  if (data.filterValues.button?.categoryFilterId) {
    const buttonItem = {
      categoryFilterId: data.filterValues.button?.categoryFilterId,
      stringValue: data.filterValues.button?.stringValue,
    };

    filterValues.push(buttonItem);
  }

  if (data.filterValues.ranges?.length) {
    const rangesItems = data.filterValues.ranges.map((range) => ({
      categoryFilterId: range.categoryFilterId,
      numberValue: range.numberValue,
      minValue: range.minValue,
      maxValue: range.maxValue,
    }));

    filterValues.push(...rangesItems);
  }

  formData.append('id', `${data.id}`);
  formData.append('title', data.title);
  formData.append('description', data.description);
  formData.append('price', `${data.price}`);
  if (data.filterId) {
    formData.append('filterId', `${data.filterId}`);
  }
  if (data.categoryId) {
    formData.append('categoryId', `${data.categoryId}`);
  }
  formData.append('customFieldsString', customFieldsString);
  formData.append('filterValues', JSON.stringify(filterValues));

  data.files.forEach((file) => {
    formData.append('files', file);
  });

  if (data.postPurchaseMessage) {
    formData.append('postPaymentMessage', data.postPurchaseMessage);
  }

  if (data.autoDelivery !== undefined) {
    formData.append('autoDeliveryEnabled', String(data.autoDelivery));
  }
  
  // Добавляем данные инвентаря для редактирования
  if (data.inventory && data.inventory.length > 0) {
    formData.append('deliveryData', data.inventory.join('\n'));
  }
  
  if (data.stockQuantity !== undefined) {
    formData.append('availableQuantity', String(data.stockQuantity));
  }
  
  formData.append('replaceAllImages', 'true');

  return request({
    method: 'PUT',
    url: API_PATHS.announcement.edit,
    data: formData,
    signal,
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
};

export const getAnnouncementInfo = (
  id: string,
  accessToken?: string,
  signal?: AbortSignal,
): Promise<AxiosResponse> => {
  return request({
    method: 'GET',
    url: API_PATHS.announcement.getById(id),
    signal,
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
};

export const getAnnouncements = (params: IAnnouncementsParams, signal?: AbortSignal) => {
  return request({
    method: 'GET',
    url: API_PATHS.announcement.getAll(params),
    signal,
  });
};

export const buyAnnouncement = (data: { productId: number }, accessToken: string, signal?: AbortSignal) => {
  return request({
    method: 'POST',
    url: API_PATHS.announcement.buy,
    data,
    signal,
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
};

export const confirmAnnouncementPurchaseData = (
  data: { productId: number; customerId: number; purchaseId: number },
  accessToken: string,
  signal?: AbortSignal,
) => {
  return request({
    method: 'POST',
    url: API_PATHS.announcement.confirmBuy,
    data,
    signal,
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
};

export const confirmAnnouncementPayment = (
  data: { productId: number; sellerId: number; purchaseId: number },
  accessToken: string,
  signal?: AbortSignal,
) => {
  return request({
    method: 'POST',
    url: API_PATHS.announcement.confirmPayment,
    data,
    signal,
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
};

export const deleteAnnouncement = (
  productId: number,
  accessToken: string,
  signal?: AbortSignal,
): Promise<AxiosResponse> => {
  return request({
    method: 'DELETE',
    url: API_PATHS.announcement.delete(productId),
    signal,
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
};
