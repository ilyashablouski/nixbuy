import Image, { StaticImageData } from 'next/image';
import { FC, MouseEventHandler, ReactElement } from 'react';

import styles from './card.module.scss';
import { Rating } from '@/components/Rating';

type ProductCardProps = {
  title: string;
  date: string;
  owner: string;
  price: number;
  imgUrl: StaticImageData | string;
  statusText: string;
  rating?: string;
  reviewsCount?: number;
  buyButton?: ReactElement;
  onClickCard?: MouseEventHandler<HTMLDivElement>;
};

export const ProductCard: FC<ProductCardProps> = ({
  imgUrl,
  title,
  date,
  owner,
  price,
  statusText,
  rating,
  reviewsCount,
  buyButton,
  onClickCard,
}) => {
  return (
    <div className={styles.card} onClick={onClickCard} style={onClickCard ? { cursor: 'pointer' } : {}}>
      <div className={styles.card__img}>
        <Image src={imgUrl} alt={title} fill style={{ objectFit: 'cover', borderRadius: '12px' }} />
      </div>

      <div className={styles.card__content}>
        <p className={styles.card__name}>{title}</p>
        <p className={styles.card__owner}>
          <span>{rating && <Rating rating={rating} />}</span>
          <span>({reviewsCount}&nbsp;оценки)</span>
          <span className={styles.dote}></span>
          <span> {owner}</span>
          <span className={styles.dote}></span>
          <span>{date}</span>
        </p>
      </div>
      <div className={styles.footer}>
        <p className={styles.price}>{price} ₽</p>
        {!!buyButton ? buyButton : <div className={styles.status}>{statusText}</div>}
      </div>
    </div>
  );
};
