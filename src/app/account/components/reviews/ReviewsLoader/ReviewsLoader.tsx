import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';

import { getServerToken, getUserProfileReq } from '@/api';
import ReviewsContent from '@/app/account/components/reviews/ReviewsContent';
import { RESPONSE_MESSAGES } from '@/constants/RESPONSE_MESSAGES';
import { IUserReviewDTO } from '@/types/user/user';

//ToDO: remove if not needed
const ReviewsLoader = () => {
  const [reviews, setReviews] = useState<Array<IUserReviewDTO>>([]);

  useEffect(() => {
    async function fetchReviews() {
      try {
        const {
          data: { accessToken },
        } = await getServerToken();

        const response = await getUserProfileReq(accessToken);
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
