import { AxiosResponse } from "axios"

import { API_PATHS } from "@/api/API_PATHS"
import { request } from "@/api/inde"
import { ITopUpPayload } from "@/app/finances/types"

export const topUpWallet = (type: string, data: ITopUpPayload, signal?: AbortSignal): Promise<AxiosResponse<any>> => {
    return request({
        method: 'POST',
        url: API_PATHS.payment.topUp(type),
        data,
        signal
    })
}

export const withdrawWallet = (type: string, data: any, signal?: AbortSignal): Promise<AxiosResponse<any>> => {
    return request({
        method: 'POST',
        url: API_PATHS.payment.withdraw(type),
        data,
        signal
    })
}