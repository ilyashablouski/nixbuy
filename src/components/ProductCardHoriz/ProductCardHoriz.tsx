import Image from 'next/image';
import { FC } from 'react';

import styles from './ProductCardHoriz.module.scss';
import { Rating } from '../Rating';

interface ProductCardHorizProps {
  title: string;
  owner: string;
  price: number;
  rating: string;
  imgUrl: string;
}

const ProductCardHoriz: FC<ProductCardHorizProps> = ({
  title,
  owner,
  price,
  rating,
  imgUrl,
}) => {
  return (
    <div className={styles.cardHoriz}>
      <div className={styles.cardHorizImg}>
        <Image src={imgUrl} alt={title} layout="fill" />
      </div>

      <div className={styles.cardHorizContent}>
        <p className={styles.cardHorizDescription}>
          <span className={styles.cardHorizTitle}>{title}</span>
          <span className={styles.cardHorizPrice}>{price} ₽</span>
        </p>

        <div className={styles.cardHorizOwner}>
          <Rating rating={rating} />
          <span className={styles.cardHorizDot}></span>
          {owner}
        </div>
      </div>
    </div>
  );
};

export default ProductCardHoriz;
