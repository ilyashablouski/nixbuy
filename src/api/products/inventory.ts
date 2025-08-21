import { AxiosResponse } from 'axios';

import { request } from '../utils';

export interface IProductInventoryItem {
  id: number;
  productId: number;
  data: string;
  sortOrder: number;
  isUsed: boolean;
  usedAt: Date | null;
  usedByUserId: number | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface IInventoryResponse {
  ok: boolean;
  data: {
    items: IProductInventoryItem[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
    statistics: {
      total: number;
      available: number;
      used: number;
    };
  };
}

export const getProductInventory = (
  productId: number,
  params?: {
    includeUsed?: boolean;
    sortBy?: 'sortOrder' | 'createdAt' | 'updatedAt' | 'isUsed';
    sortOrder?: 'ASC' | 'DESC';
    page?: number;
    limit?: number;
  },
  accessToken?: string,
  signal?: AbortSignal,
): Promise<AxiosResponse<IInventoryResponse>> => {
  const queryParams = new URLSearchParams();
  if (params?.includeUsed !== undefined) queryParams.set('includeUsed', String(params.includeUsed));
  if (params?.sortBy) queryParams.set('sortBy', params.sortBy);
  if (params?.sortOrder) queryParams.set('sortOrder', params.sortOrder);
  if (params?.page) queryParams.set('page', String(params.page));
  if (params?.limit) queryParams.set('limit', String(params.limit));

  const queryString = queryParams.toString();
  const url = `v1/api/product/${productId}/inventory${queryString ? `?${queryString}` : ''}`;

  const headers = accessToken ? { Authorization: `Bearer ${accessToken}` } : {};

  return request({
    method: 'GET',
    url,
    signal,
    headers,
  });
};

export const addInventoryItem = (
  productId: number,
  data: { data: string },
  accessToken: string,
  signal?: AbortSignal,
): Promise<AxiosResponse> => {
  return request({
    method: 'POST',
    url: `/v1/api/product/${productId}/inventory`,
    data,
    signal,
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
};

export const addInventoryItems = (
  productId: number,
  items: string[],
  accessToken: string,
  signal?: AbortSignal,
): Promise<AxiosResponse> => {
  return request({
    method: 'POST',
    url: `/v1/api/product/${productId}/inventory/bulk`,
    data: { items },
    signal,
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
};

export const addEmptyInventoryItems = (
  productId: number,
  count: number,
  accessToken: string,
  signal?: AbortSignal,
): Promise<AxiosResponse> => {
  return request({
    method: 'POST',
    url: `/v1/api/product/${productId}/inventory/empty`,
    data: { count },
    signal,
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
};

export const updateInventoryItem = (
  productId: number,
  itemId: number,
  data: { data?: string; sortOrder?: number },
  accessToken: string,
  signal?: AbortSignal,
): Promise<AxiosResponse> => {
  return request({
    method: 'PUT',
    url: `/v1/api/product/${productId}/inventory/${itemId}`,
    data,
    signal,
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
};

export const deleteInventoryItem = (
  productId: number,
  itemId: number,
  accessToken: string,
  signal?: AbortSignal,
): Promise<AxiosResponse> => {
  return request({
    method: 'DELETE',
    url: `/v1/api/product/${productId}/inventory/${itemId}`,
    signal,
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
};

export const deleteInventoryItems = (
  productId: number,
  itemIds: number[],
  accessToken: string,
  signal?: AbortSignal,
): Promise<AxiosResponse> => {
  return request({
    method: 'DELETE',
    url: `/v1/api/product/${productId}/inventory/bulk`,
    data: { itemIds },
    signal,
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
};

export const clearProductInventory = (
  productId: number,
  accessToken: string,
  signal?: AbortSignal,
): Promise<AxiosResponse> => {
  return request({
    method: 'DELETE',
    url: `/v1/api/product/${productId}/inventory/clear`,
    signal,
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
};