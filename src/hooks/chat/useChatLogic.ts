import { useState } from 'react';
import { useDebouncedValue } from './useDebounceValue';
import { chatcards } from '@/app/chat/components/mock';

export const useChatLogic = () => {
  const [inputValue, setInputValue] = useState('');
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const debouncedSearch = useDebouncedValue(inputValue, 500);

  const filteredChats = chatcards.filter((chat) =>
    chat.name.toLowerCase().includes(debouncedSearch.toLowerCase())
  );

  const activeChat = chatcards.find((chat) => chat.id === activeChatId);

  const noChatsAtAll = chatcards.length === 0;
  const noSearchResults = filteredChats.length === 0 && inputValue !== '';

  const calculateUnreadCount = (
    messages: { id: string; text: string; time: string }[]
  ) => messages.length;

  return {
    inputValue,
    setInputValue,
    activeChatId,
    setActiveChatId,
    filteredChats,
    activeChat,
    noChatsAtAll,
    noSearchResults,
    calculateUnreadCount,
  };
};
