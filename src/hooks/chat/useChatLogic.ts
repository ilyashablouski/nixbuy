import { useContext, useMemo, useRef, useState } from 'react';

import useDebouncedValue from './useDebounceValue';
import { EmitEventEnum } from '@/app/api/chat/events';
import { SocketContext } from '@/app/wrapper';
import { useAppSelector } from '@/store/hooks/hooks';
import { selectChats } from '@/store/slices/chat/chatListSlice';

const useChatLogic = () => {
  const [inputValue, setInputValue] = useState('');
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const heartbeatInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  const heartbeatDelay = 20000; // 20 секунд

  const socket = useContext(SocketContext);
  const chats = useAppSelector(selectChats);
  const debouncedSearch = useDebouncedValue(inputValue, 500);

  const filteredChats = useMemo(() => {
    return chats.filter((chat) =>
      (chat.name || '').toLowerCase().includes(debouncedSearch.toLowerCase()),
    )
  }, [chats, debouncedSearch])

  const allChats = [...filteredChats];
  const activeChat = allChats.find((chat) => chat.id === activeChatId);
  const noChatsAtAll = chats.length === 0;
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
    stopHeartbeat
  };
};

export default useChatLogic;
