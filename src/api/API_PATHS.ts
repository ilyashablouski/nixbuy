import { IAnnouncementsParams } from '@/app/create-announcement/types';
import { GetMyProductEnum } from '@/types/products/products';

export const API_PATHS = {
  categories: (searchString?: string | null, isMain?: boolean) =>
    `v1/api/categories?isMain=${isMain}${searchString ? `&search=${searchString}` : ''}`,
  getCategoryInfo: (url: string) => `v1/api/category/${url}`,
  getSubcategoryFilters: (categoryId: number, filterId: number) => 
    `v1/category-filters/category/${categoryId}/${filterId}`,
  payment: {
    getMethods: (operationType: string) => `v1/api/payment/methods/${operationType}`,
    topUp: (type: string) => `v1/api/payment/payment/create/${type}`,
    withdraw: (type: string) => `v1/api/payment/payout/create/${type}`,
  },
  auth: {
    createUser: 'v1/api/auth/sign-up',
    checkEmail: '/v1/api/auth/check-activation',
    logInUser: 'v1/api/auth/login',
    checkLogin: 'v1/api/user/my-profile',
    googleLogin: 'v1/api/auth/google/login',
    googleCallback: 'v1/api/auth/google/callback',
    VKLogin: '/v1/api/auth/vk/login',
    VKCallback: 'v1/api/auth/vk/callback',
    recoveryPasswordEmail: '/v1/api/auth/reset-password/initiate',
    recoveryPasswordCheckCode: '/v1/api/auth/reset-password/check-code',
    recoveryPassword: '/v1/api/auth/reset-password/change-password',
    twoFactorAuthGenerateQrCode: 'v1/api/auth/2fa/generate',
    twoFactorSendCode: 'v1/api/auth/2fa/turn-on',
    nextJSAuthCheck: '/api/auth/me',
  },
  user: {
    getUserProfile: 'v1/api/user/my-profile',
    updateUserProfile: 'v1/api/user/profile',
    toggleTelegramNotifications: '/v1/api/telegram/notifications/toggle',
    getReferralStats: '/v1/api/referral/stats',
    transferReferralPayment: '/v1/api/referral/transfer',
    getUserById: (id: number) => `/v1/api/user/${id}`,
    getUserProducts: (id: number) => `/v1/api/user/${id}/products`,
    getReviewsAboutUser: (userId: number) => `/v1/api/reviews/user/${userId}/received`,
  },
  telegram: {
    verify: 'v1/api/telegram/verify',
    disconnect: 'v1/api/telegram/disconnect',
    toggleNotifications: 'v1/api/telegram/notifications/toggle',
  },
  apiRouts: {
    setServerToken: 'api/auth/set-token',
    getServerToken: 'api/auth/get-token',
    deleteServerToken: 'api/auth/delete-token',
    refreshAccessToken: 'v1/api/auth/refresh',
  },
  announcement: {
    createFree: '/v1/api/product',
    createPaid: '/v1/api/product/paid',
    edit: '/v1/api/product',
    getById: (id: string) => `v1/api/product/${id}`,
    delete: (id: number) => `/v1/api/product/${id}`,
    getAll: (params: IAnnouncementsParams) => {
      const { categoryIds, filterId, customFields, filterCriteria, optionId, valueFrom, valueTo, count } = params;

      return `/v1/api/products?${categoryIds?.map((id) => `categoryIds[]=${id}&`)}${filterId ? `filterId=${filterId}&` : ''}${!!customFields?.length ? customFields?.map((id) => `customFields[]=${id}&`).join('') : ''}${!!filterCriteria?.length ? `filterCriteria=${JSON.stringify(filterCriteria)}&` : ''}${!!optionId?.length ? optionId?.map((id) => `optionId[]=${id}&`).join('') : ''}${valueFrom ? `valueFrom=${valueFrom}&` : ''}${valueTo ? `valueTo=${valueTo}&` : ''}${count ? `count=${count}` : ''}`;
    },
    buy: '/v1/api/product/buy',
    confirmBuy: '/v1/api/product/confirm-transfer',
    confirmPayment: '/v1/api/product/confirmReceipt',
  },
  pricing: {
    get: '/v1/api/pricing',
  },
  products: {
    get: (type: GetMyProductEnum) => `/v1/api/products/my-products/${type}`,
    getSales: '/v1/api/products/my-products/my_sales',
    getPurchases: '/v1/api/products/my-products/my_purchases',
  },
  reviews: {
    create: '/v1/api/reviews',
  },
  platform: {
    getCommissionPercent: '/v1/platform/constants',
  },
};
