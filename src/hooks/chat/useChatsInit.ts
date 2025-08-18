import { useContext, useEffect } from 'react';

import { SubscribeEventEnum, EmitEventEnum } from '@/app/api/chat/events';
import { ChatType, Message } from '@/app/chat/types';
import { SocketContext } from '@/app/wrapper';
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import { selectChats, setChats, updateChatOnline } from '@/store/slices/chat/chatListSlice';

interface GetChatsPayload {
  ok: boolean;
  data: {
    product?: {
      id: number;
      title: string;
    } | null;
    id: string;
    chatType: string;
    unreadCount: number;
    customer: {
      id: number;
      name: string;
      avatar: string;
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
            customerId: chat?.customer.id,
            productId: chat?.product?.id || null,
            name: chat?.customer?.name,
            avatar: chat?.customer.avatar,
            online: chat?.customer.online,
            messages: chat.message ? [chat.message] : [],
          }));
          dispatch(setChats(chats));
        });

        socket.on(EmitEventEnum.ChangeOnline, (payload: ChangeOnlinePayload) => {
          if (!payload?.ok || !payload.data) {
            console.error('[ERROR] Ошибка изменения статуса онлайн:', payload?.message);
            return;
          }

          const { id, online } = payload.data;
          const chat = chats.find((c) => c.customerId === id);

          if (chat) {
            dispatch(
              updateChatOnline({
                id: chat.id,
                online,
              }),
            );
          }
        });

        // Global handler for new messages to update chat list
        socket.on(EmitEventEnum.NewMessage, (payload: any) => {
          console.log('[CHATS-INIT] Received new message globally:', payload);
          // Re-fetch chats to update last messages and unread counts
          socket.emit(SubscribeEventEnum.GetChats);
        });
      });
    };

    initialize();

    return () => {
      if (socket) {
        // socket.off('connect');
        // socket.off(SubscribeEventEnum.GetChats);
        // socket.off(EmitEventEnum.ChangeOnline);
        socket.off(EmitEventEnum.NewMessage);
      }
    };

  }, [chats, dispatch, socket]);
};

export default useChatsInit;