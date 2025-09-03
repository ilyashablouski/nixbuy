import { createSlice, PayloadAction, createSelector } from '@reduxjs/toolkit';

import { Message } from '@/app/chat/types';

import type { ChatType } from '@/app/chat/types';

interface ChatState {
  chats: Record<string, ChatType>;
  currentChatId: string | null;
  isMobileProductChatOpened: boolean;
  isDisputeStarted: boolean;
}

const initialState: ChatState = {
  chats: {},
  currentChatId: null,
  isDisputeStarted: false,
  isMobileProductChatOpened: false,
};

interface RootState {
  chat: ChatState;
}

export const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    setIsMobileProductChatOpened(state, action: PayloadAction<boolean>) {
      console.log('[REDUX] setIsMobileProductChatOpened:', {
        from: state.isMobileProductChatOpened,
        to: action.payload,
        stack: new Error().stack
      });
      state.isMobileProductChatOpened = action.payload;
    },
    setCurrentChatId(state, action: PayloadAction<string | null>) {
      state.currentChatId = action.payload;
    },
    setIsDisputeStarted(state, action: PayloadAction<boolean>) {
      state.isDisputeStarted = action.payload;
    },
    addMessage: (
      state,
      action: PayloadAction<{
        message: Message;
        userId: string;
        customerId: number;
      }>,
    ) => {
      const { message } = action.payload;
      const { chatId } = message;

      console.log('[REDUX-CHAT] 📝 addMessage called:', {
        messageId: message.id,
        chatId: chatId,
        senderId: message.senderId,
        currentChatsCount: Object.keys(state.chats).length,
        chatExists: !!state.chats[chatId]
      });

      const isStoreMessageExist = state.chats[chatId]?.messages.some((m) => m.id === message.id);

      if (!state.chats[chatId]) {
        console.log('[REDUX-CHAT] 🆕 Creating new chat:', chatId);
        state.chats[chatId] = {
          id: chatId,
          messages: [],
          unreadCount: 0,
          name: '',
          avatar: '',
          online: false,
          // Новая архитектура - добавляем обязательные поля
          otherParticipantId: 0,
          otherParticipant: {
            id: 0,
            name: '',
            nameShort: '',
            online: false,
            avatar: null,
          },
        };
      }

      if (!isStoreMessageExist) {
        console.log('[REDUX-CHAT] ➕ Adding message to chat:', {
          chatId: chatId,
          messageId: message.id,
          currentMessagesCount: state.chats[chatId].messages.length
        });
        state.chats[chatId].messages.push(message);
        console.log('[REDUX-CHAT] ✅ Message added, new count:', state.chats[chatId].messages.length);
      } else {
        console.log('[REDUX-CHAT] ⚠️ Message already exists:', message.id);
      }
    },
    setMessages: (
      state,
      action: PayloadAction<{
        chatId: string;
        messages: Message[];
        userId: string;
        customerId: number;
      }>,
    ) => {
      const { chatId, messages, userId, customerId } = action.payload;
      if (!state.chats[chatId]) {
        state.chats[chatId] = {
          id: chatId,
          messages: [],
          unreadCount: 0,
          name: '',
          avatar: '',
          online: false,
          chatType: 'default',
          // Новая архитектура
          otherParticipantId: customerId,
          otherParticipant: {
            id: customerId,
            name: '',
            nameShort: '',
            online: false,
            avatar: null,
          },
        };
      }
      state.chats[chatId] = {
        ...state.chats[chatId],
        messages,
        unreadCount: messages.filter((msg) => !msg.read && String(msg.senderId) !== userId).length,
      };
    },
    markMessageAsRead: (
      state,
      action: PayloadAction<{
        chatId: string;
        messageId: string;
        userId: string;
      }>,
    ) => {
      const { chatId, messageId, userId } = action.payload;
      const chat = state.chats[chatId];
      if (chat) {
        const message = chat.messages.find((msg) => msg.id === messageId);
        if (message && !message.read) {
          message.read = true;
          chat.unreadCount = chat.messages.filter(
            (msg) => !msg.read && String(msg.senderId) !== userId,
          ).length;
        }
      }
    },
    markMessagesAsRead: (
      state,
      action: PayloadAction<{
        chatId: string;
        messageIds: string[];
        userId: string;
      }>,
    ) => {
      const { chatId, messageIds, userId } = action.payload;
      const chat = state.chats[chatId];
      if (chat) {
        chat.messages = chat.messages.map((msg) =>
          messageIds.includes(msg.id) && !msg.read ? { ...msg, read: true } : msg,
        );
        chat.unreadCount = chat.messages.filter(
          (msg) => !msg.read && String(msg.senderId) !== userId,
        ).length;
      }
    },
  },
});

export const { setCurrentChatId, setIsMobileProductChatOpened, setIsDisputeStarted, addMessage, setMessages, markMessageAsRead, markMessagesAsRead } = chatSlice.actions;

const selectChatState = (state: RootState) => state.chat;
export const selectCurrentChatId = (state: RootState) => state.chat.currentChatId;

export const selectIsMobileProductChatOpened = (state: RootState) => state.chat.isMobileProductChatOpened;

export const selectIsDisputeStarted = (state: RootState) => state.chat.isDisputeStarted;

export const selectMessagesByChatId = (chatId: string) =>
  createSelector([selectChatState], (chatState) => chatState.chats[chatId]?.messages || []);

export const selectUnreadCountByChatId = (chatId: string) =>
  createSelector([selectChatState], (chatState) => chatState.chats[chatId]?.unreadCount || 0);

export default chatSlice.reducer;
