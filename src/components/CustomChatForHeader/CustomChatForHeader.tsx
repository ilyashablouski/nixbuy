'use client';
import Link from 'next/link';

import styles from './CustomChatForHeader.module.scss';
import { useAppSelector } from '@/store/hooks/hooks';
import { selectChats } from '@/store/slices/chat/chatListSlice';

import ChatIcon from '@/assets/icons/ChatIcon.svg';
import NotificationDotIcon from '@/assets/icons/NotificationDot.svg';

const CustomChatForHeader = () => {
  const chats = useAppSelector(selectChats);
  const hasUnreadCount = chats.some((chat) => chat.unreadCount && chat.unreadCount > 0);
  
  return (
    <Link href="/chat" className={styles.chatButtonWrapper}>
      <button className={styles.chatButton} type="button">
        {hasUnreadCount && <NotificationDotIcon className={styles.greenCircleMain} />}
        <ChatIcon />
      </button>
    </Link>
  );
};

export default CustomChatForHeader;
