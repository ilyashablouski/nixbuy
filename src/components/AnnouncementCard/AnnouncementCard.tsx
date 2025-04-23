import classNames from 'classnames'
import Image from 'next/image'

import styles from './AnnouncementCard.module.scss'
import brawlHero from './brawl-hero.png'
import { CustomButton } from '../CustomButton'

import StarIcon from '@/assets/icons/StarIcon.svg'

export const AnnouncementCard = () => {
  return (
    <div className={styles.card}>
      <Image
        src={brawlHero}
        alt="Превью"
        className={styles.cardImage}
      />
      <div className={styles.cardDesc}>
        <p className={styles.cardTitle}>360 гемов быстро 💎💎💎 360 гемов быстро</p>
        <div className={styles.cardInfo}>
          <div className={styles.cardMark}>
            <StarIcon
              className={classNames(
                styles.cardMarkStar,
                { [styles.cardMarkStarActive]: true }
              )}
            />
            <p className={styles.cardMarkTitle}>4.8 (32 оценки)</p>
          </div>
          <div className={styles.cardInfoSeparator}></div>
          <span className={styles.cardMarkTitle}>ShadowFox</span>
        </div>
      </div>
      <div className={styles.cardFooter}>
        <p className={styles.cardPrice}>1 000 ₽</p>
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