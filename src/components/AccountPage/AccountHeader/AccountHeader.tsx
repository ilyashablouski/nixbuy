'use client';

import Image from 'next/image';
import { FC, useEffect, useState } from 'react';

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
  const [avatarName, setAvatarName] = useState('');

  useEffect(() => {
    setAvatarName(generateAvatarName(userName));
  }, [userName]);

  return (
    <div className={styles.user__header}>
      <div className={styles.circle}>
        {avatar ? (
          <Image
            src={avatar}
            alt="User avatar"
            objectFit="cover"
            quality={80}
            fill={true}
            className={styles.user__avatar}
          />
        ) : (
          avatarName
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
