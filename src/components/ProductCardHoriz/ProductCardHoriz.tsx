import Image from 'next/image';
import { FC } from 'react';

import styles from './ProductCardHoriz.module.scss';
import { Rating } from '../Rating';

interface ProductCardHorizProps {
  title: string;
  owner: string;
  price: number;
  rating: string;
  reviewsCount?: number;
  imgUrl: string;
}

const ProductCardHoriz: FC<ProductCardHorizProps> = ({
  title,
  owner,
  price,
  rating,
  reviewsCount,
  imgUrl,
}) => {
  return (
    <div className={styles.cardHoriz}>
      <div className={styles.cardHorizImg}>
        <Image src={imgUrl} alt={title} fill />
      </div>

      <div className={styles.cardHorizContent}>
        <p className={styles.cardHorizDescription}>
          <span className={styles.cardHorizTitle}>{title}</span>
          <span className={styles.cardHorizPrice}>{price} ₽</span>
        </p>

        <div className={styles.cardHorizOwner}>
          <Rating rating={rating} />{!!reviewsCount && <span>({reviewsCount}&nbsp;оценки)</span>}
          <span className={styles.cardHorizDot}></span>
          {owner}
        </div>
      </div>
    </div>
  );
};

export default ProductCardHoriz;
