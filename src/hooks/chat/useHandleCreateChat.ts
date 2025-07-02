import { useContext } from 'react';
import { toast } from 'react-toastify';

import { EmitEventEnum, SubscribeEventEnum } from '@/app/api/chat/events';
import { Message, MessageTypeEnum, User } from '@/app/chat/types';
import { SocketContext } from '@/app/wrapper';
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import { addChat, selectChats } from '@/store/slices/chat/chatListSlice';
import { addMessage } from '@/store/slices/chat/chatSlice';

interface ChatCreatedPayload {
  ok: boolean;
  data: {
    message: {
      chatId: string;
    };
    chat: { id: string };
    newChat: boolean;
  };
  message?: string;
}

const useHandleCreateChat = (userID: string | null, productId: number | null) => {
  const socket = useContext(SocketContext);

  const dispatch = useAppDispatch();
  const chats = useAppSelector(selectChats);

  const handleCreateChat = async (user: User, initialMessage: string | null, file?: { file: any, type: MessageTypeEnum }, chatType?: string) => {
    if (!socket?.connected) {
      toast.error('Соединение не установлено');
      return null;
    }

    if (!userID) {
      toast.error('Ошибка авторизации. Пожалуйста, войдите в аккаунт');
      return null;
    }

    const chatExists = chats.some((chat) => chat.customerId === user.id);
    if (chatExists) {
      const existingChat = chats.find((chat) => chat.customerId === user.id);
      return existingChat?.id || null;
    }

    const userIdNumber = Number(userID);
    if (isNaN(userIdNumber)) {
      toast.error('Ошибка обработки идентификатора пользователя');
      return null;
    }

    const ownerIdNumber = Number(user.id);
    if (isNaN(ownerIdNumber)) {
      toast.error('Ошибка обработки идентификатора владельца');
      return null;
    }

    return new Promise<string | null>((resolve) => {
      socket.emit(!!file ? EmitEventEnum.CreateMessageWithFile : SubscribeEventEnum.CreateMessage, {
        chatId: null,
        senderId: userIdNumber,
        to: ownerIdNumber,
        // TODO: убрать на бэке валидацию - Текст сообщения не может быть пустым
        text: !!initialMessage?.length ? initialMessage : 'Приветствую!',
        file: file?.file || null,
        productId,
        chatType: chatType || 'product_chat',
        messageType: file?.type || MessageTypeEnum.USER,
      });

      const handleChatCreated = (payload: ChatCreatedPayload) => {
        if (payload.ok && payload.data.newChat) {
          const chatId = payload.data.chat.id;
          alert(chatId)
          const message: Message = {
            id: payload.data.message.chatId,
            senderId: String(userIdNumber),
            text: initialMessage || '',
            createdAt: new Date().toISOString(),
            chatId: payload.data.chat.id,
          };
          const newChat = {
            id: chatId,
            name: user.name,
            avatar: user.avatar,
            online: true,
            messages: [message],
            customerId: user.id,
            chatType: chatType || 'product_chat',
          };
          dispatch(addChat(newChat));
          dispatch(
            addMessage({
              message,
              userId: String(userIdNumber),
              customerId: user.id,
            }),
          );
          resolve(chatId);
        } else {
          toast.error('Ошибка создания чата: ' + (payload?.message || 'Неизвестная ошибка'));
          resolve(null);
        }
        // socket.off(SubscribeEventEnum.CreateMessage, handleChatCreated);
      };

      socket.on(SubscribeEventEnum.CreateMessage, handleChatCreated);
    });
  }

  return handleCreateChat;
};

export default useHandleCreateChat;
