'use client';
import { useRouter as useRouterNav } from 'next/navigation';
import { useEffect } from 'react';

import styles from '../Chat.module.scss';
import {
  ChatList,
  ChatListSkeleton,
  ChatMessages,
  EmptyChatsMessage,
  NotSelectedChat,
  SearchInput,
} from '../components';
// Убираем ненужные импорты для продаж/покупок
import { useChatLogic } from '@/hooks/chat';

interface IProps {
  params: Promise<{ slug: string }>;
}

export default function Chat({ params }: IProps) {
  const {
    inputValue,
    setInputValue,
    activeChatId,
    setActiveChatId,
    allChats,
    noChatsAtAll,
    noSearchResults,
    isLoadingChats,
  } = useChatLogic();
  const router = useRouterNav();
  // const dispatch = useAppDispatch();
  // const windowWidth = useWindowWidth();

  // Убираем состояние для продаж/покупок - не нужно в новой архитектуре

  const getSlug = async () => {
    const { slug } = await params;
    if (slug && slug[0]) {
      setActiveChatId(slug[0]);
    }
  };

  useEffect(() => {
    getSlug();
  }, []);

  useEffect(() => {
    // Sync a CSS variable with the actual visual viewport height (iOS keyboard-safe)
    const root = document.documentElement;

    const setAppVh = () => {
      const vh = (window.visualViewport?.height ?? window.innerHeight);
      root.style.setProperty('--app-vh', `${vh}px`);
    };

    setAppVh();

    window.visualViewport?.addEventListener('resize', setAppVh);
    window.visualViewport?.addEventListener('scroll', setAppVh);
    window.addEventListener('orientationchange', setAppVh);

    return () => {
      window.visualViewport?.removeEventListener('resize', setAppVh);
      window.visualViewport?.removeEventListener('scroll', setAppVh);
      window.removeEventListener('orientationchange', setAppVh);
    };
  }, []);

  // useEffect(() => {
  //   if (activeChatId && windowWidth && windowWidth < 768) {
  //     dispatch(setIsMobileProductChatOpened(true));
  //     // Добавляем класс к body для скрытия футера сайта и убирания padding
  //     document.body.classList.add('mobile-chat-opened');
  //     document.body.style.overflow = 'hidden';
  //     window.scrollTo({
  //       top: 0,
  //     });
  //   } else {
  //     document.body.classList.remove('mobile-chat-opened');
  //     document.body.style.overflow = 'auto';
  //   }
  //   return () => {
  //     dispatch(setIsMobileProductChatOpened(false));
  //     document.body.classList.remove('mobile-chat-opened');
  //     document.body.style.overflow = 'auto';
  //   };
  // }, [activeChatId, windowWidth]);

  // Убираем загрузку продаж/покупок - не нужны в новой архитектуре

  const handleBackToChats = () => {
    setActiveChatId(null);
    if (typeof window !== 'undefined' && window.history.length > 1) {
      router.back();
    } else {
      router.replace('/chat');
    }
  };

  const onSelect = (id: string) => {
    if (id) {
      router.push(`/chat/${id}`);
    }
  };

  return (
    <div className={styles.main}>
      <h2 className={styles.title}>Чаты</h2>
      {noChatsAtAll ? (
        <EmptyChatsMessage />
      ) : (
        <div className={styles.chat_container}>
          <div className={`${styles.chat_sidebar} ${activeChatId ? styles.chat_sidebar__hidden : ''}`}>
            <SearchInput
              value={inputValue}
              placeholder="Поиск"
              onChange={(e) => setInputValue(e.target.value)}
            />
            {isLoadingChats ? (
              <ChatListSkeleton count={5} />
            ) : noSearchResults ? (
              <div className={styles.no_results}>Чаты не найдены</div>
            ) : (
              <ChatList chats={allChats} activeChatId={activeChatId} onSelect={onSelect} />
            )}
          </div>

          <div className={`${styles.chat_main} ${activeChatId ? styles.chat_main__active : ''}`}>
            {activeChatId ? (
              <ChatMessages activeChatId={activeChatId} onBack={handleBackToChats} />
            ) : (
              <NotSelectedChat />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
