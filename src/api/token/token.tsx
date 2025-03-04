import { API_PATHS } from "../API_PATHS";
import { request } from "../utils";
import { ISetServerTokenData } from "@/types/token/token";

export const setServerToken = (data: ISetServerTokenData) => {
  return request({
    method: "POST",
    url: API_PATHS.apiRouts.setServerToken,
    data,
  });
};
