import { API_PATHS } from "../API_PATHS";
import { request } from "../utils";

type TReview = { productId: number, text: string, starsCount: number };

export const leaveReview = (data: TReview, accessToken: string, signal?: AbortSignal) => {
  return request({
    method: 'POST',
    url: API_PATHS.reviews.create,
    data,
    signal,
    headers: {
      Authorization: `Bearer ${accessToken}`
    }
  })
}