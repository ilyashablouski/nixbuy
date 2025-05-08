import { createSlice, PayloadAction } from '@reduxjs/toolkit';

import { Message } from '@/app/chat/types';

interface SupportChatState {
    id: string;
    name: string;
    avatar: string;
    messages: Message[];
}

interface RootState {
    supportChat: SupportChatState;
}

const initialState: SupportChatState = {
    id: 'support',
    name: 'Поддержка',
    avatar: '',
    messages: [],
};

export const supportChatSlice = createSlice({
    name: 'supportChat',
    initialState,
    reducers: {
        setSupportChat: (state, action: PayloadAction<SupportChatState>) => {
            state.id = action.payload.id;
            state.name = action.payload.name;
            state.avatar = action.payload.avatar;
            state.messages = action.payload.messages;
        },
        addMessageToSupportChat: (state, action: PayloadAction<Message>) => {
            state.messages.push(action.payload);
        },
        setSupportChatMessages: (state, action: PayloadAction<Message[]>) => {
            state.messages = action.payload;
        },
    },
});

export const {
    setSupportChat,
    addMessageToSupportChat,
    setSupportChatMessages,
} = supportChatSlice.actions;

export const selectSupportChat = (state: RootState) => state.supportChat;

export default supportChatSlice.reducer;