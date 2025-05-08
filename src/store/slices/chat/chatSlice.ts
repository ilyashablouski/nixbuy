import { createSlice, PayloadAction, createSelector } from '@reduxjs/toolkit';

import { Message } from '@/app/chat/types';

import type { ChatType } from '@/app/chat/types';

interface ChatState {
    chats: Record<string, ChatType>;
}

const initialState: ChatState = {
    chats: {},
};

interface RootState {
    chat: ChatState;
}

export const chatSlice = createSlice({
    name: 'chat',
    initialState,
    reducers: {
        addMessage: (
            state,
            action: PayloadAction<{
                message: Message;
                userId: string;
                customerId: number;
            }>
        ) => {
            const { message } = action.payload;
            const { chatId } = message;
            if (!state.chats[chatId]) {
                state.chats[chatId] = {
                    id: chatId,
                    messages: [],
                    unreadCount: 0,
                    name: '',
                    avatar: '',
                    online: false,
                };
            }
            state.chats[chatId].messages.push(message);
        },
        setMessages: (
            state,
            action: PayloadAction<{
                chatId: string;
                messages: Message[];
                userId: string;
                customerId: number;
            }>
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
                    customerId,
                };
            }
            state.chats[chatId] = {
                ...state.chats[chatId],
                messages,
                unreadCount: messages.filter(
                    (msg) => !msg.read && String(msg.senderId) !== userId
                ).length,
            };
        },
        markMessageAsRead: (
            state,
            action: PayloadAction<{
                chatId: string;
                messageId: string;
                userId: string;
            }>
        ) => {
            const { chatId, messageId, userId } = action.payload;
            const chat = state.chats[chatId];
            if (chat) {
                const message = chat.messages.find(
                    (msg) => msg.id === messageId
                );
                if (message && !message.read) {
                    message.read = true;
                    chat.unreadCount = chat.messages.filter(
                        (msg) => !msg.read && String(msg.senderId) !== userId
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
            }>
        ) => {
            const { chatId, messageIds, userId } = action.payload;
            const chat = state.chats[chatId];
            if (chat) {
                chat.messages = chat.messages.map((msg) =>
                    messageIds.includes(msg.id) && !msg.read
                        ? { ...msg, read: true }
                        : msg
                );
                chat.unreadCount = chat.messages.filter(
                    (msg) => !msg.read && String(msg.senderId) !== userId
                ).length;
            }
        },
    },
});

export const {
    addMessage,
    setMessages,
    markMessageAsRead,
    markMessagesAsRead,

} = chatSlice.actions;

const selectChatState = (state: RootState) => state.chat;

export const selectMessagesByChatId = (chatId: string) =>
    createSelector(
        [selectChatState],
        (chatState) => chatState.chats[chatId]?.messages || []
    );

export const selectUnreadCountByChatId = (chatId: string) =>
    createSelector(
        [selectChatState],
        (chatState) => chatState.chats[chatId]?.unreadCount || 0
    );

export default chatSlice.reducer;
