import { AxiosResponse } from "axios";

import { API_PATHS } from "../API_PATHS";
import { request } from "../utils";
import {
  ICreateUserReqData,
  ICreateUserResp,
  ILogInUserReqData,
  ILogInUserResp,
} from "@/types/auth/auth";

export const createUser = (
  data: ICreateUserReqData
): Promise<AxiosResponse<ICreateUserResp>> => {
  return request({
    method: "POST",
    url: API_PATHS.auth.createUser,
    data,
  });
};

export const logInUser = (
  data: ILogInUserReqData
): Promise<AxiosResponse<ILogInUserResp>> => {
  return request({
    method: "POST",
    url: API_PATHS.auth.logInUser,
    data,
  });
};
