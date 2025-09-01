import React from 'react';

import styles from './ChatCardSkeleton.module.scss';

const ChatCardSkeleton = () => {
  return (
    <div className={styles.card}>
      <div className={styles.avatar}>
        <div className={styles.avatarSkeleton}></div>
      </div>
      
      <div className={styles.chatDetails}>
        <div className={styles.nameSkeleton}></div>
        <div className={styles.messageSkeleton}></div>
      </div>
      
      <div className={styles.timeAndCount}>
        <div className={styles.timeSkeleton}></div>
      </div>
    </div>
  );
};

export default ChatCardSkeleton;