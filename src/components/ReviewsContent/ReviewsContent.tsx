import { FC } from 'react';

import styles from './ReviewsContent.module.scss';
import Comment from '@/components/Comment';
import { CustomParagraph } from '@/components/CustomParagraph';
import { mapReviewsData } from '@/components/ReviewsContent/utils/mapReviewsData';
import { IUserReviewDTO } from '@/types/user/user';

interface IReviewsContentProps {
  reviews: Array<IUserReviewDTO>;
}

const ReviewsContent: FC<IReviewsContentProps> = ({ reviews }) => {
  const mappedReviews = mapReviewsData(reviews);

  return (
    <div className={styles.reviews}>
      <div className={styles.reviews__header}>Отзывы</div>
      {mappedReviews.length > 0 ? (
        mappedReviews.map((item, id, arr) => (
          <Comment {...item} key={id} isBorder={arr.length !== id + 1} />
        ))
      ) : (
        <CustomParagraph>Отзывов пока нет</CustomParagraph>
      )}
    </div>
  );
};
export default ReviewsContent;
