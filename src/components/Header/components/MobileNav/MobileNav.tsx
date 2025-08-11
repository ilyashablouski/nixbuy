'use client';

import classNames from 'classnames';
import { useRouter } from 'next/navigation';

import styles from './MobileNav.module.scss';
import { CustomButton } from '@/components/CustomButton';
import { CustomLink } from '@/components/CustomLink';
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import { setIsAuthPortal } from '@/store/slices/auth/authSlice';
import { selectIsUserAuth } from '@/store/slices/auth/isUserAuthSlice';
import { selectActiveChatId, selectChats } from '@/store/slices/chat/chatListSlice';
import { selectIsMobileProductChatOpened } from '@/store/slices/chat/chatSlice';

import CatalogIcon from '@/assets/icons/CatalogIcon.svg';
import ChatIcon from '@/assets/icons/ChatsIcon.svg';
import NotificationDotIcon from '@/assets/icons/NotificationDot.svg';
import PlusIcon from '@/assets/icons/PlusIcon.svg';

export const MobileNav = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const isAuth = useAppSelector(selectIsUserAuth);
  const isMobileProductChatOpened = useAppSelector(selectIsMobileProductChatOpened);

  const chats = useAppSelector(selectChats);
  const hasUnreadCount = chats.some((chat) => chat.unreadCount && chat.unreadCount > 0);

  const activeChatId = useAppSelector(selectActiveChatId);
  const isSpecificChatOpen = !!activeChatId || isMobileProductChatOpened;

  const handleApplyBtnClick = () => {
    if (!isAuth) {
      dispatch(setIsAuthPortal(true));
    } else {
      router.push('/create-announcement');
    }
  };

  const navClassName = `${styles.root} ${isSpecificChatOpen ? styles.hideOnMobileChat : ''}`;

  return (
    <nav className={navClassName}>
      <CustomLink href="#" className={styles.link}>
        <CatalogIcon />
        Каталог
      </CustomLink>
      <CustomButton className={styles.link} onClick={handleApplyBtnClick}>
        <PlusIcon />
        Подать
      </CustomButton>
      <CustomLink href="/chat" className={classNames(styles.link, styles.chatBtn)}>
        {hasUnreadCount && <NotificationDotIcon className={styles.greenCircleMain} />}
        <ChatIcon />
        Чаты
      </CustomLink>
    </nav>
  );
};
