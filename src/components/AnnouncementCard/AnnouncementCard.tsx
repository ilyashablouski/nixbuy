import Image from 'next/image'

import styles from './AnnouncementCard.module.scss'
import brawlHero from './brawl-hero.png'
import { CustomButton } from '../CustomButton'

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
          <span>ShadowFox</span>
          <div className={styles.cardInfoSeparator}></div>
          <span>13 марта 2025</span>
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