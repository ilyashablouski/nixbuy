import { FC, useEffect, useState } from 'react';
import { toast } from 'react-toastify';

import { ReviewsContent } from '@/app/account/components/reviews/ReviewsContent/ReviewsContent';
import { ReviewsType } from '@/app/account/components/reviews/types';
import { RESPONSE_MESSAGES } from '@/constants/RESPONSE_MESSAGES';

interface IReviewsLoaderProps {
  userId: string;
  accessToken: string;
}

// тестовые данные (комментарии)
const reviewsMockData: ReviewsType = [
  {
    text: 'Сделал всё по красоте, не первый раз обращаюсь к этому продавцу. Всем советую ребят, всё делает быстро и качественно. Спасибо.',
    subText: '☑️170 ГЕМОВ BRAWL STARS на твой аккаунт☑️',
    senderName: 'ShadowFox',
    senderTime: '12:37',
    senderDate: '13 марта 2025 ',
    countOfStars: 3,
  },
  {
    text: 'Всё ок',
    subText: '☑️170 ГЕМОВ BRAWL STARS на твой аккаунт☑️',
    senderName: 'ShadowFox',
    senderTime: '12:37',
    senderDate: '13 марта 2025 ',
    countOfStars: 5,
  },
  {
    text: 'Сделал всё по красоте, не первый раз обращаюсь к этому продавцу. Всем советую ребят, всё делает быстро и качественно. Спасибо.',
    subText: '☑️170 ГЕМОВ BRAWL STARS на твой аккаунт☑️',
    senderName: 'ShadowFox',
    senderTime: '12:37',
    senderDate: '13 марта 2025 ',
    countOfStars: 3,
  },
];

export const ReviewsLoader: FC<IReviewsLoaderProps> = ({
  userId,
  accessToken,
}: {
  userId: string;
  accessToken: string;
}) => {
  const [reviews, setReviews] = useState<ReviewsType>(reviewsMockData);

  useEffect(() => {
    async function fetchReviews() {
      try {
        // const response = await getUserProfileReq(userId, accessToken);
        // const { reviews } = response.data;
        setReviews(reviewsMockData);
      } catch (error) {
        console.error(RESPONSE_MESSAGES.profileReviewsLoadError, error);
        toast.error(RESPONSE_MESSAGES.profileReviewsLoadError);
      }
    }

    fetchReviews();
  }, [userId, accessToken]);

  return <ReviewsContent reviews={reviews} />;
};
