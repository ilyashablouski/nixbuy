'use client';
import Link from 'next/link';

import styles from './CustomChatForHeader.module.scss';

import ChatIcon from '@/assets/icons/ChatIcon.svg';

const CustomChatForHeader = () => {
  return (
    <Link href="/chat" className={styles.chatButtonWrapper}>
      <button className={styles.chatButton} type="button">
        <ChatIcon />
      </button>
    </Link>
  );
};

export default CustomChatForHeader;
