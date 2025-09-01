import React from 'react';

import styles from './MessagesSkeleton.module.scss';

interface MessagesSkeletonProps {
  count?: number;
}

const MessageSkeleton = ({ isOwn }: { isOwn: boolean }) => {
  return (
    <div className={`${styles.messageSkeleton} ${isOwn ? styles.own : styles.other}`}>
      <div className={styles.messageContent}>
        <div className={styles.textSkeleton}></div>
        <div className={styles.textSkeleton} style={{ width: '70%' }}></div>
        <div className={styles.timeSkeleton}></div>
      </div>
    </div>
  );
};

const MessagesSkeleton = ({ count = 6 }: MessagesSkeletonProps) => {
  return (
    <div className={styles.messagesList}>
      {Array.from({ length: count }, (_, index) => (
        <MessageSkeleton 
          key={index} 
          isOwn={index % 3 === 0} // Случайно распределяем между своими и чужими
        />
      ))}
    </div>
  );
};

export default MessagesSkeleton;