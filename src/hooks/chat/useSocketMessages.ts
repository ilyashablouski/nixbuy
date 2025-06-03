import { useEffect, useRef, useMemo } from 'react';

import { SubscribeEventEnum } from '@/app/api/chat/events';
import { initializeSocket, getSocket } from '@/app/api/chat/socket';
import { Message } from '@/app/chat/types';
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import { setMessages, addMessage, selectMessagesByChatId } from '@/store/slices/chat/chatSlice'; // Добавляем addMessage
import { selectUser } from '@/store/slices/user/userSlice';

interface GetMessagesPayload {
  ok: boolean;
  data: {
    messages: Message[];
    lastId?: number | null;
    chatId?: string;
  };
  message?: string;
}

const useSocketMessages = (userId?: string | null) => {
  const dispatch = useAppDispatch();
  const socketInitialized = useRef(false);
  const chatIdRef = useRef<string | null>(null);
  const currentMessagesRef = useRef<Message[]>([]);
  const currentMessages = useAppSelector((state) =>
    chatIdRef.current ? selectMessagesByChatId(chatIdRef.current)(state) : [],
  );

  const userFromStore = useAppSelector(selectUser);
  const effectiveUserId = useMemo(() => userId || userFromStore?.id, [userId, userFromStore?.id]);

  useEffect(() => {
    currentMessagesRef.current = currentMessages;
  }, [currentMessages]);

  useEffect(() => {
    if (socketInitialized.current || !effectiveUserId) return;

    const initialize = async () => {
      await initializeSocket();
      const socket = getSocket();

      if (!socket) {
        return;
      }

      socketInitialized.current = true;

      const originalEmit = socket.emit.bind(socket);
      socket.emit = (event: string, data) => {
        if (event === SubscribeEventEnum.GetMessages && data?.chatId) {
          chatIdRef.current = data.chatId;
        }
        return originalEmit(event, data);
      };

      const handleNewMessage = (payload: { ok: boolean; data: { message: Message }; message?: string }) => {
        if (!payload?.ok || !payload.data?.message) {
          console.error('Ошибка получения сообщения:', payload?.message);
          return;
        }

        const message = payload.data.message;
        const chatId = message.chatId;

        if (!chatId || !effectiveUserId) return;

        // Фильтруем сообщения по роли получателя
        const isBuyer = Number(effectiveUserId) === message.customerId;
        if (
          message.messageType === 'system' &&
          message.recipientRole &&
          ((message.recipientRole === 'buyer' && !isBuyer) || (message.recipientRole === 'seller' && isBuyer))
        ) {
          return; // Игнорируем сообщения, не предназначенные для текущего пользователя
        }

        // Добавляем новое сообщение к существующим, вместо замены
        dispatch(
          addMessage({
            message,
            userId: String(effectiveUserId),
            customerId: message.customerId || 0,
          }),
        );
      };

      socket.on(SubscribeEventEnum.CreateMessage, handleNewMessage);

      socket.on(SubscribeEventEnum.GetMessages, (payload: GetMessagesPayload) => {
        if (!payload?.ok || !payload.data) {
          return;
        }

        const { messages: serverMessages } = payload.data;
        const chatId = payload.data.chatId || chatIdRef.current;

        if (!chatId || !effectiveUserId) {
          return;
        }

        const customerId = serverMessages[0]?.customerId || 0;

        dispatch(
          setMessages({
            chatId,
            messages: serverMessages,
            userId: String(effectiveUserId),
            customerId,
          }),
        );
      });

      return () => {
        socket.off(SubscribeEventEnum.CreateMessage, handleNewMessage);
        socket.off(SubscribeEventEnum.GetMessages);
      };
    };

    initialize().catch((error) => console.error('Ошибка инициализации сообщений:', error));
  }, [dispatch, effectiveUserId]);

  useEffect(() => {
    return () => {
      const socket = getSocket();
      if (socket) {
        socket.off('connect');
        socket.off('disconnect');
        socket.off(SubscribeEventEnum.GetMessages);
        socket.off(SubscribeEventEnum.CreateMessage);
      }
    };
  }, []);
};

export default useSocketMessages;