'use client';

import { useRouter } from 'next/navigation';

import styles from './MobileNav.module.scss';
import { CustomButton } from '@/components/CustomButton';
import { CustomLink } from '@/components/CustomLink';
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import { setIsAuthPortal } from '@/store/slices/auth/authSlice';
import { selectIsUserAuth } from '@/store/slices/auth/isUserAuthSlice';
import { selectActiveChatId } from '@/store/slices/chat/chatListSlice';

import CatalogIcon from '@/assets/icons/CatalogIcon.svg';
import ChatIcon from '@/assets/icons/ChatsIcon.svg';
import PlusIcon from '@/assets/icons/PlusIcon.svg';

export const MobileNav = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const isAuth = useAppSelector(selectIsUserAuth);
  const activeChatId = useAppSelector(selectActiveChatId);
  const isSpecificChatOpen = !!activeChatId;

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
      <CustomLink href="/chat" className={styles.link}>
        <ChatIcon />
        Чаты
      </CustomLink>
    </nav>
  );
};
