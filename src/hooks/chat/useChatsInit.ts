import { useContext, useEffect } from 'react';

import { SubscribeEventEnum, EmitEventEnum } from '@/app/api/chat/events';
import { ChatType, Message } from '@/app/chat/types';
import { SocketContext } from '@/app/wrapper';
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import { selectChats, setChats, updateChatOnline } from '@/store/slices/chat/chatListSlice';

interface GetChatsPayload {
  ok: boolean;
  data: {
    id: string;
    chatType: string;
    unreadCount: number;
    otherParticipantId: number;
    otherParticipant: {
      id: number;
      name: string;
      nameShort: string;
      avatar?: string;
      online: boolean;
    };
    message: Message;
  }[];
  message?: string;
}

interface ChangeOnlinePayload {
  ok: boolean;
  data: {
    id: number;
    online: boolean;
  };
  message?: string;
}

const useChatsInit = () => {
  const chats = useAppSelector(selectChats);
  const socket = useContext(SocketContext);

  const dispatch = useAppDispatch();

  useEffect(() => {
    const initialize = () => {
      if (!socket) {
        return;
      }

      socket.on('connect', () => {
        socket.emit(SubscribeEventEnum.GetChats);

        socket.on(SubscribeEventEnum.GetChats, (payload: GetChatsPayload) => {
          if (!payload?.ok || !payload.data) {
            console.error('[ERROR] Ошибка получения чатов:', payload?.message);
            return;
          }
          const chats: ChatType[] = payload.data.map((chat) => ({
            id: chat.id,
            chatType: chat.chatType,
            unreadCount: chat.unreadCount,
            otherParticipantId: chat.otherParticipantId,
            otherParticipant: chat.otherParticipant,
            name: chat.otherParticipant?.name || '',
            avatar: chat.otherParticipant?.avatar || '',
            online: chat.otherParticipant?.online || false,
            messages: chat.message ? [chat.message] : [],
          }));
          dispatch(setChats(chats));
        });

        socket.on(EmitEventEnum.ChangeOnline, (payload: ChangeOnlinePayload) => {
          console.log('[CHATS-INIT] 🔄 ChangeOnline event received:', payload);
          
          if (!payload?.ok || !payload.data) {
            console.error('[ERROR] Ошибка изменения статуса онлайн:', payload?.message);
            return;
          }

          const { id, online } = payload.data;
          console.log('[CHATS-INIT] 🔍 Looking for chat with user ID:', id, 'new status:', online);
          console.log('[CHATS-INIT] 📋 Available chats:', chats.map(c => ({ 
            id: c.id, 
            otherParticipantId: c.otherParticipantId, 
            participantName: c.otherParticipant?.name
          })));
          
          // Ищем чат где пользователь является собеседником (otherParticipant)
          const chat = chats.find((c) => c.otherParticipantId === id);

          console.log('[CHATS-INIT] 🎯 Found chat:', chat ? { 
            id: chat.id, 
            participantName: chat.otherParticipant?.name,
            otherParticipantId: chat.otherParticipantId 
          } : 'not found');

          if (chat) {
            console.log('[CHATS-INIT] ✅ Updating chat online status');
            dispatch(
              updateChatOnline({
                id: chat.id,
                online,
              }),
            );
          } else {
            console.log('[CHATS-INIT] ❌ Chat not found for user', id);
          }
        });

        // Закомментировано - дублирует обработчик из useChatSocketHandlers
        // socket.on(EmitEventEnum.NewMessage, (payload: any) => {
        //   console.log('[CHATS-INIT] Received new message globally:', payload);
        //   // Re-fetch chats to update last messages and unread counts
        //   socket.emit(SubscribeEventEnum.GetChats);
        // });
      });
    };

    initialize();

    return () => {
      if (socket) {
        // socket.off('connect');
        // socket.off(SubscribeEventEnum.GetChats);
        // socket.off(EmitEventEnum.ChangeOnline);
        // socket.off(EmitEventEnum.NewMessage); // Закомментировано вместе с обработчиком выше
      }
    };

  }, [chats, dispatch, socket]);
};

export default useChatsInit;