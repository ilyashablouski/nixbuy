import { Dispatch } from '@reduxjs/toolkit';
import { useContext } from 'react';
import { toast } from 'react-toastify';

import { SubscribeEventEnum } from '@/app/api/chat/events';
import { SocketContext } from '@/app/wrapper';

import type { IAnnouncementInfo } from '@/app/create-announcement/types';

interface UseSendMessageProps {
  currentChatId: string | null;
  setPendingMessage: (message: string | null) => void;
  product: IAnnouncementInfo | null;
  userID: string | null;
  dispatch: Dispatch;
  handleCreateChat: (user: { id: number; name: string; avatar: string }) => void;
}

const useSendMessage = ({
  currentChatId,
  setPendingMessage,
  product,
  userID,
  handleCreateChat,
}: UseSendMessageProps) => {
  const socket = useContext(SocketContext);

  const sendMessage = (text: string) => {
    if (!socket || !socket.connected) {
      toast.error('Соединение не установлено');
      return;
    }

    if (!userID) {
      toast.error('Пользователь не авторизован или ID не получен');
      return;
    }

    if (!currentChatId && product?.owner) {
      setPendingMessage(text);
      handleCreateChat({
        id: product.owner.id,
        name: product.owner.name,
        avatar: product.owner.avatar || '',
      });
      return;
    }

    socket.emit(SubscribeEventEnum.CreateMessage, {
      chatId: currentChatId,
      senderId: userID,
      text,
      messageType: 'user',
    });
  };

  return sendMessage;
};

export default useSendMessage;
