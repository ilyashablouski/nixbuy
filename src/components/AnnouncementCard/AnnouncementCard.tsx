import classNames from 'classnames';
import Image from 'next/image';
import { MouseEventHandler } from 'react';

import styles from './AnnouncementCard.module.scss';
import { AnimatedLink } from '../AnimatedLink';
import { CustomButton } from '../CustomButton';
import { IFilteredAnnouncement } from '@/app/create-announcement/types';

import PinVipIcon from '@/assets/icons/PinVipIcon.svg';
import StarIcon from '@/assets/icons/StarIcon.svg';

interface IProps {
  data: IFilteredAnnouncement;
  onClickCard?: MouseEventHandler<HTMLDivElement>;
}

export const AnnouncementCard = ({ data, onClickCard }: IProps) => {
  // TODO: здесь д.б. главное изображение
  const image = data && data.image.split(',')[0];
  const { isPinned, isHighlighted } = data;
  
  const cardContent = (
    <div
      className={classNames(styles.card, {
        [styles.cardPinned]: isPinned,
        [styles.cardHighlighted]: isHighlighted,
      })}
    >
      <div className={styles.cardImageWrapper}>
        <Image 
          src={image} 
          alt="Превью" 
          width={200} 
          height={134} 
          className={styles.cardImage}
          style={{ objectFit: 'cover' }}
          placeholder="blur"
          blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAhEAACAQMDBQAAAAAAAAAAAAABAgMABAUGIWGRkqGx0f/EABUBAQEAAAAAAAAAAAAAAAAAAAMF/8QAGhEAAgIDAAAAAAAAAAAAAAAAAAECEgMRkf/aAAwDAQACEQMRAD8AltJagyeH0AthI5xdrLcNM91BF5pX2HaH9bcfaSXWGaRmknyJckliyjqTzSlT54b6bk+h0R4DW9TUdQGHzqA="
        />
        {isPinned && <PinVipIcon className={styles.cardPinIcon} />}
      </div>

      <div className={styles.cardDesc}>
        <p className={styles.cardTitle}>{data.title}</p>
        <div className={styles.cardInfo}>
          <div className={styles.cardMark}>
            <StarIcon
              className={classNames(styles.cardMarkStar, {
                [styles.cardMarkStarActive]: Number(data.owner.rating) > 0,
              })}
            />
            <p className={styles.cardMarkTitle}>{data.owner.rating}</p>
          </div>
          <div className={styles.cardInfoSeparator}></div>
          <span className={styles.cardMarkTitle}>{data.owner.name}</span>
        </div>
      </div>
      <div className={styles.cardFooter}>
        <p className={styles.cardPrice}>{data.price} ₽</p>
        <CustomButton
          type="button"
          theme={isHighlighted && !isPinned ? 'bunner' : 'tertiary'}
          className={styles.cardBtn}
        >
          Купить
        </CustomButton>
      </div>
    </div>
  );

  // Если есть кастомный обработчик клика, используем его
  if (onClickCard) {
    return (
      <div onClick={onClickCard} style={{ cursor: 'pointer' }}>
        {cardContent}
      </div>
    );
  }

  // Иначе используем AnimatedLink для плавной навигации
  return (
    <AnimatedLink href={`/announcement/${data.id}`}>
      {cardContent}
    </AnimatedLink>
  );
};
