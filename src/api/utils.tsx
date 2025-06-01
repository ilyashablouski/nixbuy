import axios, { AxiosRequestConfig, AxiosResponse } from 'axios';

export const baseURL = process.env.NEXT_PUBLIC_BASE_URL;
export const domainURL = process.env.NEXT_PUBLIC_DOMAIN_URL;

export const axiosInstance = axios.create({
  baseURL,
  withCredentials: true,
});

export const request = (params: AxiosRequestConfig): Promise<AxiosResponse> => {
  return axiosInstance({
    ...params,
  });
};
