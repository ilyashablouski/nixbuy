import { FC, useEffect, useState } from 'react';
import { toast } from 'react-toastify';

import ReviewsContent from '@/app/account/components/reviews/ReviewsContent';
import { ReviewsType } from '@/app/account/components/reviews/types';
import { RESPONSE_MESSAGES } from '@/constants/RESPONSE_MESSAGES';

interface IReviewsLoaderProps {
  userId: string;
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

const ReviewsLoader: FC<IReviewsLoaderProps> = ({ userId }) => {
  const [reviews, setReviews] = useState<ReviewsType>(reviewsMockData);

  useEffect(() => {
    async function fetchReviews() {
      try {
        //Todo: uncomment when access_token is needed
        // const {
        //   data: { accessToken },
        // } = await getServerToken();

        // const response = await getUserProfileReq(userId, accessToken);
        // const { reviews } = response.data;
        setReviews(reviewsMockData);
      } catch (error) {
        console.error(RESPONSE_MESSAGES.profileReviewsLoadError, error);
        toast.error(RESPONSE_MESSAGES.profileReviewsLoadError);
      }
    }

    fetchReviews();
  }, [userId]);

  return <ReviewsContent reviews={reviews} />;
};

export default ReviewsLoader;
