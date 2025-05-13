"use client";

import styles from "./MobileNav.module.scss";
import { CustomLink } from "@/components/CustomLink";
import { useAppSelector } from '@/store/hooks/hooks'; 
import { selectActiveChatId } from '@/store/slices/chat/chatListSlice'; 

import CatalogIcon from "@/assets/icons/CatalogIcon.svg";
import ChatIcon from "@/assets/icons/ChatsIcon.svg";
import PlusIcon from "@/assets/icons/PlusIcon.svg";

export const MobileNav = () => {
  const activeChatId = useAppSelector(selectActiveChatId); 
  const isSpecificChatOpen = !!activeChatId;

  const navClassName = `${styles.root} ${isSpecificChatOpen ? styles.hideOnMobileChat : ''}`;

  return (
    <nav className={navClassName}>
      <CustomLink href="/catalog" className={styles.link}>
        <CatalogIcon />
        Каталог
      </CustomLink>
      <CustomLink href="/create-announcement" className={styles.link}>
        <PlusIcon />
        Подать
      </CustomLink>
      <CustomLink href="/chat" className={styles.link}>
        <ChatIcon />
        Чаты
      </CustomLink>
    </nav>
  );
};
