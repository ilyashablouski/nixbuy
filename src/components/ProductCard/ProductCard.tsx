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
  statusText?: string;
  rating?: string;
  reviewsCount?: number;
  buyButton?: ReactElement;
  onClickCard?: MouseEventHandler<HTMLDivElement>;
  actualQuantity?: number;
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
  actualQuantity,
}) => {
  return (
    <div className={styles.card} onClick={onClickCard} style={onClickCard ? { cursor: 'pointer' } : {}}>
      <div className={styles.card__img}>
        <Image 
          src={imgUrl} 
          alt={title} 
          fill 
          style={{ objectFit: 'cover', borderRadius: '12px' }} 
          placeholder="blur"
          blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAhEAACAQMDBQAAAAAAAAAAAAABAgMABAUGIWGRkqGx0f/EABUBAQEAAAAAAAAAAAAAAAAAAAMF/8QAGhEAAgIDAAAAAAAAAAAAAAAAAAECEgMRkf/aAAwDAQACEQMRAD8AltJagyeH0AthI5xdrLcNM91BF5pX2HaH9bcfaSXWGaRmknyJckliyjqTzSlT54b6bk+h0R4DW9TUdQGHzqA="
        />
        {actualQuantity !== undefined && (
          <div className={`${styles.stockChip} ${
            actualQuantity === 0 ? styles.stockChipEmpty : 
            actualQuantity === 1 ? styles.stockChipLow : 
            styles.stockChipGood
          }`}>
            {actualQuantity === 0 ? 'Нет в наличии' : `${actualQuantity} шт.`}
          </div>
        )}
      </div>

      <div className={styles.card__content}>
        <p className={styles.card__name}>{title}</p>
        <div className={styles.card__owner}>
          {rating && <Rating rating={rating} />}
          <span>({reviewsCount}&nbsp;оценки)</span>
          <span className={styles.dote}></span>
          <span> {owner}</span>
          <span className={styles.dote}></span>
          <span>{date}</span>
        </div>
      </div>
      <div className={styles.footer}>
        <p className={styles.price}>{price}&nbsp;₽</p>
        {!!buyButton ? buyButton : <div className={styles.status}>{statusText}</div>}
      </div>
    </div>
  );
};
