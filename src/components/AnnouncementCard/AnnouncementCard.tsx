import classNames from 'classnames'
import Image from 'next/image'
import { MouseEventHandler } from 'react'

import styles from './AnnouncementCard.module.scss'
import { CustomButton } from '../CustomButton'
import { IFilteredAnnouncement } from '@/app/create-announcement/types'

import StarIcon from '@/assets/icons/StarIcon.svg'

interface IProps {
  data: IFilteredAnnouncement;
  onClickCard: MouseEventHandler<HTMLDivElement>;
}

export const AnnouncementCard = ({ data, onClickCard }: IProps) => {
  // TODO: здесь д.б. главное изображение
  const image = data && data.image.split(',')[0];

  return (
    <div className={styles.card} onClick={onClickCard}>
      <Image
        src={image}
        alt="Превью"
        width={200}
        height={134}
        className={styles.cardImage}
      />
      <div className={styles.cardDesc}>
        <p className={styles.cardTitle}>{data.title}</p>
        <div className={styles.cardInfo}>
          <div className={styles.cardMark}>
            <StarIcon
              className={classNames(
                styles.cardMarkStar,
                { [styles.cardMarkStarActive]: Number(data.owner.rating) > 0 }
              )}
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
          theme="tertiary"
          className={styles.cardBtn}
        >
          Купить
        </CustomButton>
      </div>
    </div>
  )
}