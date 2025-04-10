import { FC } from 'react';

import styles from './ReviewsContent.module.scss';
import { ReviewsType } from '@/app/account/components/reviews/types';
import { Comment } from '@/components/AccountPage/Comment';
import { CustomParagraph } from '@/components/CustomParagraph';

interface IReviewsContentProps {
  reviews: ReviewsType;
}

const ReviewsContent: FC<IReviewsContentProps> = ({ reviews }) => {
  return (
    <div className={styles.reviews}>
      <div className={styles.reviews__header}>Отзывы</div>
      {reviews.length > 0 ? (
        reviews.map((item, id, arr) => <Comment {...item} key={id} isBorder={arr.length !== id + 1} />)
      ) : (
        <CustomParagraph>Отзывов пока нет</CustomParagraph>
      )}
    </div>
  );
};
export default ReviewsContent;
