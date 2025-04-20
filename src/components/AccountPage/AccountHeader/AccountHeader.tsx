'use client';

import Image from 'next/image';
import { FC } from 'react';

import styles from './accountHeader.module.scss';
import { getFormattedDate } from '@/utils/getFormattedDate';
import { generateAvatarName } from '@/utils/transformUserName';

import StarIcon from '@/assets/icons/stars/StarIcon.svg';

interface IAccountHeaderProps {
  userName: string;
  rating: string;
  avatar: string | null;
  createdAt: string;
}

export const AccountHeader: FC<IAccountHeaderProps> = ({ userName, rating, avatar, createdAt }) => {
  const generatedAvatarName = generateAvatarName(userName);

  return (
    <div className={styles.user__header}>
      <div className={styles.circle}>
        {avatar ? (
          <Image
            src={avatar}
            alt="User avatar"
            quality={80}
            fill={true}
            style={{ objectFit: 'cover' }}
            className={styles.user__avatar}
          />
        ) : (
          generatedAvatarName
        )}
      </div>

      <div className={styles.user__info}>
        <p className={styles.user__name}>{userName}</p>
        <p className={styles.user__last_time}>с {getFormattedDate(createdAt)}</p>
      </div>

      <div className={styles.user__raiting}>
        <StarIcon />
        {Number(rating).toFixed(1)}
      </div>
    </div>
  );
};
