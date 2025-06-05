import { createSlice, PayloadAction } from '@reduxjs/toolkit';

import { SUPPORT_CHAT_TYPE } from '@/app/chat/components/constants';
import { Message } from '@/app/chat/types';

interface SupportChatState {
  id: string;
  name: string;
  avatar: string;
  chatType: string;
  messages: Message[];
}

interface RootState {
  supportChat: SupportChatState;
}

const initialState: SupportChatState = {
  id: 'support',
  name: 'Поддержка',
  avatar: '',
  chatType: SUPPORT_CHAT_TYPE,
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

export const { setSupportChat, addMessageToSupportChat, setSupportChatMessages } = supportChatSlice.actions;

export const selectSupportChat = (state: RootState) => state.supportChat;

export default supportChatSlice.reducer;
