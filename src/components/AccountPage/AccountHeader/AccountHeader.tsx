"use client";

import Image from "next/image";
import { FC, useEffect, useState } from "react";

import styles from "./accountHeader.module.scss";
import { generateAvatarName } from "@/utils/transformUserName";

import StarIcon from "@/assets/icons/stars/StarIcon.svg";

type AccountHeaderProps = {
  userName: string;
  rating: string;
  avatar: string | null;
};

export const AccountHeader: FC<AccountHeaderProps> = ({
  userName,
  rating,
  avatar,
}) => {
  const [avatarName, setAvatarName] = useState("");

  useEffect(() => {
    setAvatarName(generateAvatarName(userName));
  }, [userName]);

  return (
      <div className={styles.user__header}>

        <div className={styles.circle}>
            {avatar ?
                <Image
                  src={`data:image/jpeg;base64,${avatar}`}
                  alt="User avatar"
                  objectFit='cover'
                  quality={80}
                  fill={true}
                  className={styles.user__avatar}
                />
                : avatarName
            }
        </div>

        <div className={styles.user__info}>
          <p className={styles.user__name}>{userName}</p>
          <p className={styles.user__last_time}>с 12 января 2024</p>
        </div>

        <div className={styles.user__raiting}>
          <StarIcon/>
          {Number(rating).toFixed(1)}
        </div>
      </div>
  );
};
