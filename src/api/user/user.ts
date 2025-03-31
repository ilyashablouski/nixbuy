import {AxiosResponse} from "axios";

import {request} from "@/api";
import {API_PATHS} from "@/api/API_PATHS";
import {IUpdateProfileData} from "@/types/user/user";

//Todo: finish after correct avatar endpoint
export const updateProfile = (
    data: IUpdateProfileData,
    accessToken: string
): Promise<AxiosResponse> => {
    return request({
        method: "PUT",
        ...(process.env.NODE_ENV === "development" && {
            baseURL: "http://localhost:3000/",
        }),
        url: API_PATHS.user.profile,
        data,
        headers: {
            "Content-Type": 'application/json',
            Authorization: `Bearer ${accessToken}`,
        }
    });
};