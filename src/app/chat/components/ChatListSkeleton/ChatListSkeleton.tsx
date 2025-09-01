import React from 'react';

import styles from './ChatListSkeleton.module.scss';
import ChatCardSkeleton from '../ChatCardSkeleton';

interface ChatListSkeletonProps {
  count?: number;
}

const ChatListSkeleton = ({ count = 5 }: ChatListSkeletonProps) => {
  return (
    <div className={styles.chatListSkeleton}>
      {Array.from({ length: count }, (_, index) => (
        <ChatCardSkeleton key={index} />
      ))}
    </div>
  );
};

export default ChatListSkeleton;