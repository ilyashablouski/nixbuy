import { createSlice, PayloadAction } from '@reduxjs/toolkit';

import { SUPPORT_CHAT_TYPE } from '@/app/chat/components/constants';
import { ChatType, Message } from '@/app/chat/types';

interface RootState {
  supportChat: ChatType;
}

const initialState: ChatType = {
  id: 'support',
  name: 'Поддержка',
  avatar: '',
  chatType: SUPPORT_CHAT_TYPE,
  messages: [],
  // Новая архитектура - добавляем обязательные поля
  otherParticipantId: 0,
  otherParticipant: {
    id: 0,
    name: 'Поддержка',
    nameShort: 'Поддержка',
    online: true,
    avatar: null,
  },
};

export const supportChatSlice = createSlice({
  name: 'supportChat',
  initialState,
  reducers: {
    setSupportChat: (state, action: PayloadAction<any>) => {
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
