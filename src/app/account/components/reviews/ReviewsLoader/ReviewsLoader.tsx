import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';

import { getServerToken, getUserProfileReq } from '@/api';
import ReviewsContent from '@/app/account/components/reviews/ReviewsContent';
import { RESPONSE_MESSAGES } from '@/constants/RESPONSE_MESSAGES';
import { IUserReviewDTO } from '@/types/user/user';

// тестовые данные (комментарии)
const reviewsMockData: Array<IUserReviewDTO> = [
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

//ToDO: remove if not needed
const ReviewsLoader = () => {
  const [reviews, setReviews] = useState<Array<IUserReviewDTO>>(reviewsMockData);

  useEffect(() => {
    async function fetchReviews() {
      try {
        const {
          data: { accessToken },
        } = await getServerToken();

        const response = await getUserProfileReq(accessToken);
        console.log('response.data:', response.data);
        // const { reviews } = response.data;
        // setReviews(reviews);
      } catch (error) {
        console.error(RESPONSE_MESSAGES.profileReviewsLoadError, error);
        toast.error(RESPONSE_MESSAGES.profileReviewsLoadError);
      }
    }

    fetchReviews();
  }, []);

  return <ReviewsContent reviews={reviews} />;
};

export default ReviewsLoader;
