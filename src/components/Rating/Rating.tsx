import classNames from 'classnames';

import styles from './Rating.module.scss'

import StarIcon from '@/assets/icons/StarIcon.svg';

interface IProps {
  rating: string;
}

export const Rating = ({ rating }: IProps) => {
  const numRating = Number(rating);

  return (
    <div className={styles.rating}>
      <StarIcon
        className={classNames(
          styles.ratingStar,
          { [styles.ratingStarActive]: numRating !== 0 }
        )}
      />
      <p className={styles.ratingTitle}>{!!numRating ? numRating : 'нет оценок'}</p>
    </div>
  )
}