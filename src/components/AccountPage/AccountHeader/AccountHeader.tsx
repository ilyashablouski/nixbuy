"use client";
import { FC, useEffect, useState } from "react";

import styles from "./accountHeader.module.scss";
import { generateAvatarName } from "@/utils/transformUserName";

import StarIcon from "@/assets/icons/stars/StarIcon.svg";

type AccountHeaderProps = {
  userName: string;
  rating: string;
};

export const AccountHeader: FC<AccountHeaderProps> = ({
  userName,
  rating,
}) => {
  const [avatarName, setAvatarName] = useState("");

  useEffect(() => {
    setAvatarName(generateAvatarName(userName));
  }, [userName]);

  return (
    <div className={styles.user__header}>
      <div className={styles.circle}>{avatarName}</div>

      <div className={styles.user__info}>
        <p className={styles.user__name}>{userName}</p>
        <p className={styles.user__last_time}>с 12 января 2024</p>
      </div>

      <div className={styles.user__raiting}>
        <StarIcon />
        {Number(rating).toFixed(1)}
      </div>
    </div>
  );
};
