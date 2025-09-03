import { createSlice, PayloadAction, createEntityAdapter, createSelector } from '@reduxjs/toolkit';

import { Message } from '@/app/chat/types';
import { Chat, UserStatus, ChatMessage } from '@/services/chat/WebSocketService';

// Helper для конвертации Message в ChatMessage
const messageToWebSocketMessage = (message: Message): ChatMessage => ({
  id: message.id,
  chatId: message.chatId,
  senderId: message.senderId,
  text: message.text,
  messageType: (message.messageType as 'user' | 'system' | 'file') || 'user',
  createdAt: message.createdAt,
  sender: {
    id: message.senderId ? parseInt(message.senderId) : null,
    name: message.nameShort || '',
    avatar: undefined,
  }
});

// Нормализованная структура для чатов
const chatsAdapter = createEntityAdapter<Chat>({
  sortComparer: (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
});

// Нормализованная структура для сообщений
const messagesAdapter = createEntityAdapter<Message>({
  sortComparer: (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
});

interface NewChatState {
  // Нормализованные чаты
  chats: ReturnType<typeof chatsAdapter.getInitialState>;
  
  // Нормализованные сообщения
  messages: ReturnType<typeof messagesAdapter.getInitialState>;
  
  // Маппинг чат -> сообщения
  chatMessages: Record<string, string[]>; // chatId -> messageIds[]
  
  // Статусы пользователей
  userStatuses: Record<number, boolean>; // userId -> online status
  
  // UI состояния
  currentChatId: string | null;
  isLoading: boolean;
  isConnected: boolean;
  
  // Непрочитанные сообщения
  totalUnreadCount: number;
  
  // Активные чаты (для heartbeat)
  activeChats: string[];
}

const initialState: NewChatState = {
  chats: chatsAdapter.getInitialState(),
  messages: messagesAdapter.getInitialState(),
  chatMessages: {},
  userStatuses: {},
  currentChatId: null,
  isLoading: false,
  isConnected: false,
  totalUnreadCount: 0,
  activeChats: [],
};

export const newChatSlice = createSlice({
  name: 'newChat',
  initialState,
  reducers: {
    // Соединение
    setConnectionStatus: (state, action: PayloadAction<boolean>) => {
      state.isConnected = action.payload;
    },

    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },

    // Чаты
    setChats: (state, action: PayloadAction<Chat[]>) => {
      chatsAdapter.setAll(state.chats, action.payload);
      
      // Пересчитываем общее количество непрочитанных
      state.totalUnreadCount = action.payload.reduce((total, chat) => total + chat.unreadCount, 0);
    },

    addChat: (state, action: PayloadAction<Chat>) => {
      chatsAdapter.addOne(state.chats, action.payload);
      state.totalUnreadCount += action.payload.unreadCount;
      
      // Выключаем загрузку
      state.isLoading = false;
    },

    updateChat: (state, action: PayloadAction<{ id: string; changes: Partial<Chat> }>) => {
      const { id, changes } = action.payload;
      const existingChat = state.chats.entities[id];
      
      if (existingChat && changes.unreadCount !== undefined) {
        // Обновляем общий счетчик
        state.totalUnreadCount = state.totalUnreadCount - existingChat.unreadCount + changes.unreadCount;
      }
      
      chatsAdapter.updateOne(state.chats, { id, changes });
    },

    // Сообщения
    setChatMessages: (state, action: PayloadAction<{ chatId: string; messages: Message[] }>) => {
      const { chatId, messages } = action.payload;
      
      // Добавляем сообщения
      messagesAdapter.upsertMany(state.messages, messages);
      
      // Обновляем маппинг чат -> сообщения
      state.chatMessages[chatId] = messages.map(m => m.id);
      
      // Выключаем загрузку
      state.isLoading = false;
    },

    addMessage: (state, action: PayloadAction<Message>) => {
      const message = action.payload;
      
      // Добавляем сообщение
      messagesAdapter.addOne(state.messages, message);
      
      // Обновляем маппинг
      if (!state.chatMessages[message.chatId]) {
        state.chatMessages[message.chatId] = [];
      }
      state.chatMessages[message.chatId].push(message.id);
      
      // Обновляем чат
      const chat = state.chats.entities[message.chatId];
      if (chat) {
        chatsAdapter.updateOne(state.chats, {
          id: message.chatId,
          changes: {
            lastMessage: messageToWebSocketMessage(message),
            updatedAt: message.createdAt,
            // Увеличиваем счетчик только если сообщение не от текущего пользователя
            // TODO: получать currentUserId из контекста
            unreadCount: chat.unreadCount + (message.senderId !== 'current_user_id' ? 1 : 0)
          }
        });
      }
    },

    // Статусы пользователей
    setUserStatus: (state, action: PayloadAction<UserStatus>) => {
      const { id, online } = action.payload;
      state.userStatuses[id] = online;
    },

    setUserStatuses: (state, action: PayloadAction<Record<number, boolean>>) => {
      state.userStatuses = { ...state.userStatuses, ...action.payload };
    },

    // Текущий чат
    setCurrentChat: (state, action: PayloadAction<string | null>) => {
      // Деактивируем предыдущий чат
      if (state.currentChatId) {
        state.activeChats = state.activeChats.filter(id => id !== state.currentChatId);
      }
      
      state.currentChatId = action.payload;
      
      // Активируем новый чат
      if (action.payload) {
        if (!state.activeChats.includes(action.payload)) {
          state.activeChats.push(action.payload);
        }
        
        // Сбрасываем счетчик непрочитанных для активного чата
        const chat = state.chats.entities[action.payload];
        if (chat && chat.unreadCount > 0) {
          const oldUnread = chat.unreadCount;
          chatsAdapter.updateOne(state.chats, {
            id: action.payload,
            changes: { unreadCount: 0 }
          });
          state.totalUnreadCount -= oldUnread;
        }
      }
    },

    // Очистка
    clearChat: (state, action: PayloadAction<string>) => {
      const chatId = action.payload;
      
      // Удаляем сообщения чата
      if (state.chatMessages[chatId]) {
        messagesAdapter.removeMany(state.messages, state.chatMessages[chatId]);
        delete state.chatMessages[chatId];
      }
      
      // Удаляем чат
      chatsAdapter.removeOne(state.chats, chatId);
      
      // Убираем из активных
      state.activeChats = state.activeChats.filter(id => id !== chatId);
      
      if (state.currentChatId === chatId) {
        state.currentChatId = null;
      }
    },

    reset: () => initialState,
  },
});

export const {
  setConnectionStatus,
  setLoading,
  setChats,
  addChat,
  updateChat,
  setChatMessages,
  addMessage,
  setUserStatus,
  setUserStatuses,
  setCurrentChat,
  clearChat,
  reset
} = newChatSlice.actions;

// Селекторы
const selectNewChatState = (state: any) => state.newChat || {
  chats: chatsAdapter.getInitialState(),
  messages: messagesAdapter.getInitialState(),
  chatMessages: {},
  userStatuses: {},
  currentChatId: null,
  isLoading: false,
  isConnected: false,
  totalUnreadCount: 0,
  activeChats: [],
};

// Базовые селекторы чатов
export const {
  selectAll: selectAllChats,
  selectById: selectChatById,
  selectIds: selectChatIds,
} = chatsAdapter.getSelectors((state: any) => selectNewChatState(state).chats);

// Базовые селекторы сообщений  
export const {
  selectAll: selectAllMessages,
  selectById: selectMessageById,
} = messagesAdapter.getSelectors((state: any) => selectNewChatState(state).messages);

// Кастомные селекторы
export const selectCurrentChatId = createSelector(
  selectNewChatState,
  (state) => state.currentChatId
);

export const selectIsConnected = createSelector(
  selectNewChatState,
  (state) => state.isConnected
);

export const selectIsLoading = createSelector(
  selectNewChatState,
  (state) => state.isLoading
);

export const selectTotalUnreadCount = createSelector(
  selectNewChatState,
  (state) => state.totalUnreadCount
);

export const selectUserStatuses = createSelector(
  selectNewChatState,
  (state) => state.userStatuses
);

// Селектор для получения сообщений конкретного чата
export const selectChatMessages = (chatId: string) => createSelector(
  selectNewChatState,
  selectAllMessages,
  (state, allMessages) => {
    const messageIds = state.chatMessages[chatId] || [];
    return messageIds.map((id: string) => allMessages.find(m => m.id === id)).filter(Boolean) as Message[];
  }
);

// Селектор для получения чата с дополнительной информацией
export const selectChatWithStatus = (chatId: string) => createSelector(
  (state: any) => selectChatById(state, chatId),
  selectUserStatuses,
  (chat, userStatuses) => {
    if (!chat) return null;
    
    return {
      ...chat,
      participants: chat.participants?.map(p => ({
        ...p,
        user: {
          ...p.user,
          online: userStatuses[p.userId] ?? p.user.online
        }
      })) || []
    };
  }
);

// Селектор для текущего чата с сообщениями
export const selectCurrentChatWithMessages = createSelector(
  selectCurrentChatId,
  selectNewChatState,
  selectAllMessages,
  selectUserStatuses,
  (currentChatId, state, allMessages, userStatuses) => {
    if (!currentChatId) return null;
    
    const chat = state.chats.entities[currentChatId];
    if (!chat) return null;
    
    const messageIds = state.chatMessages[currentChatId] || [];
    const messages = messageIds.map((id: string) => allMessages.find(m => m.id === id)).filter(Boolean) as Message[];
    
    return {
      chat: {
        ...chat,
        participants: chat.participants?.map((p: any) => ({
          ...p,
          user: {
            ...p.user,
            online: userStatuses[p.userId] ?? p.user.online
          }
        })) || []
      },
      messages
    };
  }
);

export default newChatSlice.reducer;