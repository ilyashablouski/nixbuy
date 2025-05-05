import { useState } from 'react';

import { useDebouncedValue } from './useDebounceValue';
import { useAppSelector } from '@/store/hooks/hooks';
import { selectChats } from '@/store/slices/chat/chatListSlice';
import { selectSupportChat } from '@/store/slices/chat/supportChatSlice';

export const useChatLogic = () => {
    const [inputValue, setInputValue] = useState('');
    const [activeChatId, setActiveChatId] = useState<string | null>(null);

    const chats = useAppSelector(selectChats);
    const supportChat = useAppSelector(selectSupportChat);
    const debouncedSearch = useDebouncedValue(inputValue, 500);

    const filteredChats = chats.filter((chat) =>
        (chat.name || '').toLowerCase().includes(debouncedSearch.toLowerCase())
    );

    const allChats = [supportChat, ...filteredChats];
    const activeChat = allChats.find((chat) => chat.id === activeChatId);
    const noChatsAtAll = chats.length === 0;
    const noSearchResults = filteredChats.length === 0 && inputValue !== '';

    const calculateUnreadCount = (
        messages?: { id: string; text: string; createdAt: string }[]
    ) => messages?.length ?? 0;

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
        allChats,
    };
};
