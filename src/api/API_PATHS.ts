export const API_PATHS = {
  categories: (searchString?: string) =>
    `v1/api/categories?isMain=true${
      searchString ? `&search=${searchString}` : ""
    }`,
  getCategoryInfo: (url: string) => `v1/api/category/${url}`,
  auth: {
    createUser: "v1/api/auth/sign-up",
    checkEmail: "/v1/api/auth/check-activation",
    logInUser: "v1/api/auth/login",
    checkLogin: "v1/api/user/my-profile",
    googleLogin: "v1/api/auth/google/login",
    googleCallback: "v1/api/auth/google/callback",
    VKLogin: "/v1/api/auth/vk/login",
    VKCallback: "v1/api/auth/vk/callback",
    telegramLogin: "/v1/api/auth/telegram/login",
    recoveryPasswordEmail: "/v1/api/auth/reset-password/initiate",
    recoveryPasswordCheckCode: "/v1/api/auth/reset-password/check-code",
    recoveryPassword: "/v1/api/auth/reset-password/change-password",
  },
  apiRouts: {
    setServerToken: "v1/api/auth/set-token",
    getServerToken: "v1/api/auth/get-token",
    deleteServerToken: "v1/api/auth/delete-token",
    refreshAccessToken: "/v1/api/auth/refresh",
  },
  announcement: {
    createFree: "/v1/api/product",
    createPaid: "/v1/api/product/paid"
  }
};
