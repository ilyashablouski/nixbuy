import React, { useContext, useMemo, useRef, useState } from 'react';

import useDebouncedValue from './useDebounceValue';
import { EmitEventEnum } from '@/app/api/chat/events';
import { SocketContext } from '@/app/wrapper';
import { useAppSelector } from '@/store/hooks/hooks';
import { selectSortedChats } from '@/store/slices/chat/chatListSlice';

const useChatLogic = () => {
  const [inputValue, setInputValue] = useState('');
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [isLoadingChats, setIsLoadingChats] = useState(true);
  const heartbeatInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  const heartbeatDelay = 20000; // 20 секунд

  const socket = useContext(SocketContext);
  const sortedChats = useAppSelector(selectSortedChats);
  const debouncedSearch = useDebouncedValue(inputValue, 500);
  
  // Отслеживаем загрузку чатов
  React.useEffect(() => {
    if (sortedChats.length > 0) {
      setIsLoadingChats(false);
    }
  }, [sortedChats]);

  const filteredChats = useMemo(() => {
    return sortedChats.filter((chat) =>
      (chat.otherParticipant?.name || chat.name || '').toLowerCase().includes(debouncedSearch.toLowerCase()),
    )
  }, [sortedChats, debouncedSearch])

  const allChats = filteredChats;
  const activeChat = allChats.find((chat) => chat.id === activeChatId);
  const noChatsAtAll = sortedChats.length === 0;
  const noSearchResults = filteredChats.length === 0 && inputValue !== '';

  const startHeartbeat = (chatId?: string) => {
    if (heartbeatInterval.current) {
      clearInterval(heartbeatInterval.current);
    }
    
    heartbeatInterval.current = setInterval(() => {
      if (socket && chatId) {
        socket.emit(EmitEventEnum.StartHeartbeat, { chatId });
      }
    }, heartbeatDelay);
  }

  const stopHeartbeat = () => {
    if (heartbeatInterval.current) {
      clearInterval(heartbeatInterval.current);
      heartbeatInterval.current = null;
    }
  }

  // useEffect(() => {
  //   if (!socket) {
  //     return;
  //   }
  //   socket.emit(SubscribeEventEnum.GetChats);
  // }, [socket]);

  return {
    inputValue,
    setInputValue,
    activeChatId,
    setActiveChatId,
    filteredChats,
    activeChat,
    noChatsAtAll,
    noSearchResults,
    allChats,
    startHeartbeat,
    stopHeartbeat,
    isLoadingChats
  };
};

export default useChatLogic;
