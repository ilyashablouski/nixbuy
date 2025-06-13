import { useContext, useState } from 'react';
import { toast } from 'react-toastify';

import { EmitEventEnum, SubscribeEventEnum } from '@/app/api/chat/events';
import { MessageTypeEnum } from '@/app/chat/types';
import { SocketContext } from '@/app/wrapper';
import { useAppSelector } from '@/store/hooks/hooks';
import { selectCurrentChatId } from '@/store/slices/chat/chatSlice';

import type { IAnnouncementInfo } from '@/app/create-announcement/types';

interface User {
  id: number;
  name: string;
  avatar: string | null;
}

interface UseSendMessageProps {
  setPendingMessage: (message: string | null) => void;
  product: IAnnouncementInfo | null;
  userID: string | null;
  handleCreateChat: (user: User, initialMessage: string | null, file?: { file: any, type: MessageTypeEnum }) => Promise<string | null>;
}

const useSendMessage = ({
  setPendingMessage,
  product,
  userID,
  handleCreateChat,
}: UseSendMessageProps) => {
  const socket = useContext(SocketContext);
  const currentChatId = useAppSelector(selectCurrentChatId);

  const [newCreatedChatId, setNewCreatedChatId] = useState<string | null>(null);

  const sendMessage = async (text: string | null, file?: { file: any, type: MessageTypeEnum }) => {
    if (!socket || !socket.connected) {
      toast.error('Соединение не установлено');
      return;
    }

    if (!userID) {
      toast.error('Пользователь не авторизован или ID не получен');
      return;
    }

    if (!currentChatId && product?.owner) {

      const newChatId = await handleCreateChat(
        {
          id: product.owner.id,
          name: product.owner.name,
          avatar: product.owner.avatar || '',
        },
        text,
        file
      );

      if (newChatId) {
        setPendingMessage(null);
        setNewCreatedChatId(newChatId);
      }
      return;
    }

    if (file) {
      socket.emit(EmitEventEnum.CreateMessageWithFile, {
        chatId: currentChatId,
        senderId: userID,
        text,
        messageType: file.type,
        file: file.file,
        productId: product?.id,
        type: 'product_chat',
      });
    } else {
      socket.emit(SubscribeEventEnum.CreateMessage, {
        chatId: currentChatId,
        senderId: userID,
        text,
        messageType: MessageTypeEnum.USER,
        productId: product?.id,
        type: 'product_chat',
      });
    }
  };

  return { sendMessage, newCreatedChatId };
};

export default useSendMessage;
