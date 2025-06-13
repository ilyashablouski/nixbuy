'use client';
import { useRouter as useRouterNav } from 'next/navigation';
import { useEffect } from 'react';

import styles from '../Chat.module.scss';
import { ChatList, ChatMessages, EmptyChatsMessage, NotSelectedChat, SearchInput } from '../components';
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
    activeChat,
    noChatsAtAll,
    noSearchResults,
  } = useChatLogic();
  const router = useRouterNav();

  const getSlug = async () => {
    const { slug } = await params;
    if (slug[0]) {
      setActiveChatId(slug[0]);
    }
  }

  useEffect(() => {
    getSlug();
  }, []);

  const handleBackToChats = () => {
    setActiveChatId(null);
  };

  const onSelect = (id: string) => {
    if (id) {
      router.push(`/chat/${id}`)
    }
  }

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
            {noSearchResults ? (
              <div className={styles.no_results}>Чаты не найдены</div>
            ) : (
              <ChatList
                chats={allChats}
                activeChatId={activeChatId}
                onSelect={onSelect}
              />
            )}
          </div>

          <div className={`${styles.chat_main} ${activeChatId ? styles.chat_main__active : ''}`}>
            {activeChat ? (
              <ChatMessages chat={activeChat} onBack={handleBackToChats} />
            ) : (
              <NotSelectedChat />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
