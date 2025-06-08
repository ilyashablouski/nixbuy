import { useContext, useEffect, useMemo, useState } from 'react';

import useDebouncedValue from './useDebounceValue';
import { SubscribeEventEnum } from '@/app/api/chat/events';
import { SocketContext } from '@/app/wrapper';
import { useAppSelector } from '@/store/hooks/hooks';
import { selectChats } from '@/store/slices/chat/chatListSlice';
import { selectSupportChat } from '@/store/slices/chat/supportChatSlice';

const useChatLogic = () => {
  const [inputValue, setInputValue] = useState('');
  const [activeChatId, setActiveChatId] = useState<string | null>(null);

  const socket = useContext(SocketContext);
  const chats = useAppSelector(selectChats);
  const supportChat = useAppSelector(selectSupportChat);
  const debouncedSearch = useDebouncedValue(inputValue, 500);

  const filteredChats = useMemo(() => {
    return chats.filter((chat) =>
      (chat.name || '').toLowerCase().includes(debouncedSearch.toLowerCase()),
    )
  }, [chats, debouncedSearch])

  const allChats = [supportChat, ...filteredChats];
  const activeChat = allChats.find((chat) => chat.id === activeChatId);
  const noChatsAtAll = chats.length === 0;
  const noSearchResults = filteredChats.length === 0 && inputValue !== '';

  useEffect(() => {
    if (!socket) {
      return;
    }
    socket.emit(SubscribeEventEnum.GetChats);
  }, [socket]);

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
  };
};

export default useChatLogic;
