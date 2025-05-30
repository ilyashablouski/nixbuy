import { Dispatch } from '@reduxjs/toolkit';
import { toast } from 'react-toastify';

import { SubscribeEventEnum } from '@/app/api/chat/events';
import { getSocket } from '@/app/api/chat/socket';
import { MessageTypeEnum } from '@/app/chat/types';

import type { IAnnouncementInfo } from '@/app/create-announcement/types';

interface User {
  id: number;
  name: string;
  avatar: string | null;
}

interface UseSendMessageProps {
  currentChatId: string | null;
  setPendingMessage: (message: string | null) => void;
  product: IAnnouncementInfo | null;
  userID: string | null;
  dispatch: Dispatch;
  handleCreateChat: (user: User, initialMessage: string) => Promise<string | null>;
}

const useSendMessage = ({
  currentChatId,
  setPendingMessage,
  product,
  userID,
  handleCreateChat,
}: UseSendMessageProps) => {
  const sendMessage = async (text: string) => {
    const socket = getSocket();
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
      );

      if (newChatId) {
        setPendingMessage(null);
      }
      return;
    }

    socket.emit(SubscribeEventEnum.CreateMessage, {
      chatId: currentChatId,
      senderId: userID,
      text,
      messageType: MessageTypeEnum.USER,
      productId: product?.id,
      type: 'product_chat',
    });
  };

  return sendMessage;
};

export default useSendMessage;