import { createSlice, PayloadAction } from '@reduxjs/toolkit';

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
            const exists = state.chats.some(
                (chat) => chat.id === action.payload.id
            );
            if (!exists) {
                state.chats.unshift(action.payload);
            }
        },
        setChats: (state, action: PayloadAction<ChatType[]>) => {
            state.chats = action.payload;
        },
        updateChatOnline: (
            state,
            action: PayloadAction<{ id: string; online: boolean }>
        ) => {
            const chat = state.chats.find((c) => c.id === action.payload.id);
            if (chat) {
                chat.online = action.payload.online;
            }
        },
        setActiveChat: (state, action: PayloadAction<string | null>) => {
            state.activeChatId = action.payload;
        },
    },
});

export const { addChat, setChats, updateChatOnline, setActiveChat } =
    chatListSlice.actions;

export const selectActiveChatId = (state: { chatList: ChatListState }) =>
    state.chatList.activeChatId;

export const selectChats = (state: RootState) => state.chatList.chats;

export default chatListSlice.reducer;
