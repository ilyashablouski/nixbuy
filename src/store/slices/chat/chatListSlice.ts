import { createSlice, PayloadAction, createSelector } from '@reduxjs/toolkit';

import { SUPPORT_CHAT_TYPE } from '@/app/chat/components/constants';
import { ChatType } from '@/app/chat/types';

interface ChatListState {
  chats: ChatType[];
  activeChatId: string | null;
}

const initialState: ChatListState = {
  chats: [],
  activeChatId: null,
};

interface RootState {
  chatList: ChatListState;
}

export const chatListSlice = createSlice({
  name: 'chatList',
  initialState,
  reducers: {
    addChat: (state, action: PayloadAction<ChatType>) => {
      const exists = state.chats.some((chat) => chat.id === action.payload.id);
      if (!exists) {
        state.chats.unshift(action.payload);
      }
    },
    setChats: (state, action: PayloadAction<ChatType[]>) => {
      state.chats = action.payload;
    },
    updateChatOnline: (state, action: PayloadAction<{ id: string; online: boolean }>) => {
      const chat = state.chats.find((c) => c.id === action.payload.id);
      if (chat) {
        chat.online = action.payload.online;
      }
    },
    setActiveChat: (state, action: PayloadAction<string | null>) => {
      state.activeChatId = action.payload;
    },
    incrementUnreadCount: (state, action: PayloadAction<{ chatId: string; senderId: string | null; currentUserId: string }>) => {
      const { chatId, senderId, currentUserId } = action.payload;
      // Увеличиваем счетчик только если сообщение не от текущего пользователя или это системное сообщение
      if (senderId !== currentUserId) {
        const chat = state.chats.find((c) => c.id === chatId);
        if (chat) {
          chat.unreadCount = (chat.unreadCount || 0) + 1;
        }
      }
    },
  },
});

export const { addChat, setChats, updateChatOnline, setActiveChat, incrementUnreadCount } = chatListSlice.actions;

export const selectActiveChatId = (state: { chatList: ChatListState }) => state.chatList.activeChatId;

export const selectChats = (state: RootState) => state.chatList.chats;

export const selectChatById = (chatId: string) => (state: RootState) =>
  state.chatList.chats.find(chat => chat.id === chatId);

// Мемоизированный селектор для отсортированных чатов  
export const selectSortedChats = createSelector(
  [selectChats],
  (chats) => {
    return [...chats].sort((a, b) => {
      // Поддержка всегда вверху
      if (a.chatType === SUPPORT_CHAT_TYPE) return -1;
      if (b.chatType === SUPPORT_CHAT_TYPE) return 1;

      // Сортировка по времени последнего сообщения
      const lastA = a.messages?.length ? new Date(a.messages[a.messages.length - 1].createdAt).getTime() : 0;
      const lastB = b.messages?.length ? new Date(b.messages[b.messages.length - 1].createdAt).getTime() : 0;
      return lastB - lastA;
    });
  }
);

export default chatListSlice.reducer;
