import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface Message {
    id: string;
    chatId: string;
    senderId: string;
    text: string;
    // createdAt: string;
}

interface ChatState {
    messages: Record<string, Message[]>; // ключ - chatId
}

const initialState: ChatState = {
    messages: {},
};

export const chatSlice = createSlice({
    name: 'chat',
    initialState,
    reducers: {
        addMessage: (state, action: PayloadAction<Message>) => {
            const { chatId } = action.payload;
            if (!state.messages[chatId]) {
                state.messages[chatId] = [];
            }
            state.messages[chatId].push(action.payload);
        },
        setMessages: (
            state,
            action: PayloadAction<{ chatId: string; messages: Message[] }>
        ) => {
            const { chatId, messages } = action.payload;
            state.messages[chatId] = messages;
        },
    },
});

export const { addMessage, setMessages } = chatSlice.actions;

// Селектор для получения сообщений по chatId
export const selectMessagesByChatId = (chatId: string) => (state: any) => {
    return state.chat.messages[chatId] || [];
};

export default chatSlice.reducer;
