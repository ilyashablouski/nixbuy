export const API_PATHS = {
  categories: (searchString?: string) =>
    `v1/api/categories?isMain=true${
      searchString ? `&search=${searchString}` : ""
    }`,
  auth: {
    createUser: "v1/api/auth/sign-up",
    logInUser: "v1/api/auth/login",
  },
  apiRouts: {
    setServerToken: "/api/auth/set-token",
  },
};
