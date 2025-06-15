import { IReviewComment } from '@/components/Comment/types';
import { IUserReviewDTO } from '@/types/user/user';
import { get2DigitNumericDate, get2DigitTime } from '@/utils/getFormattedDate';

export const mapReviewsData = (reviewsData: IUserReviewDTO[]): IReviewComment[] => {
  if (!reviewsData) return [];

  return reviewsData.map((item) => {
    return {
      id: item.id,
      text: item.text,
      subText: item.product.title,
      senderName: item.user.name,
      senderTime: get2DigitTime(item.createdAt),
      senderDate: get2DigitNumericDate(item.createdAt),
      countOfStars: item.starsCount,
    };
  });
};
