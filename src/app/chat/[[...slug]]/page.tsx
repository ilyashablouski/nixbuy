'use client';
import { useRouter as useRouterNav } from 'next/navigation';
import { useEffect, useState } from 'react';

import styles from '../Chat.module.scss';
import { ChatList, ChatMessages, EmptyChatsMessage, NotSelectedChat, SearchInput } from '../components';
import { getServerToken } from '@/api';
import { getMyPurchases, getMySales } from '@/api/products/products';
import { RESPONSE_MESSAGES } from '@/constants/RESPONSE_MESSAGES';
import { useChatLogic } from '@/hooks/chat';
import useWindowWidth from '@/hooks/useWindowWidth';
import { useAppDispatch } from '@/store/hooks/hooks';
import { setIsMobileProductChatOpened } from '@/store/slices/chat/chatSlice';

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
  const dispatch = useAppDispatch();
  const windowWidth = useWindowWidth();

  const [mySales, setMySales] = useState<any>(null);
  const [myPurchases, setMyPurchases] = useState<any>(null);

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
    if (activeChatId && windowWidth && windowWidth < 768) {
      dispatch(setIsMobileProductChatOpened(true));
    }
    return () => {
      dispatch(setIsMobileProductChatOpened(false));
    };
  }, [activeChatId, windowWidth]);

  useEffect(() => {
    getSalesInfo();
    getPurchasesInfo();
  }, []);

  const getSalesInfo = async () => {
    try {
      const {
        data: { accessToken },
      } = await getServerToken();
      const { data } = await getMySales(accessToken);
      const sales = data.data;
      setMySales(sales);
    } catch (e) {
      console.error(RESPONSE_MESSAGES.unknownError, e);
    }
  };

  const getPurchasesInfo = async () => {
    try {
      const {
        data: { accessToken },
      } = await getServerToken();
      const { data } = await getMyPurchases(accessToken);
      const purchases = data.data;
      setMyPurchases(purchases);
    } catch (e) {
      console.error(RESPONSE_MESSAGES.unknownError, e);
    }
  };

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
            {noSearchResults ? (
              <div className={styles.no_results}>Чаты не найдены</div>
            ) : (
              <ChatList chats={allChats} activeChatId={activeChatId} onSelect={onSelect} />
            )}
          </div>

          <div className={`${styles.chat_main} ${activeChatId ? styles.chat_main__active : ''}`}>
            {activeChat ? (
              <ChatMessages
                chat={activeChat}
                onBack={handleBackToChats}
                mySales={mySales}
                myPurchases={myPurchases}
              />
            ) : (
              <NotSelectedChat />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
