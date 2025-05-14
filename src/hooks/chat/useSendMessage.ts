import { Dispatch } from '@reduxjs/toolkit';
import { toast } from 'react-toastify';

import { SubscribeEventEnum } from '@/app/api/chat/events';
import { getSocket } from '@/app/api/chat/socket';
import { MessageTypeEnum } from '@/app/chat/types';
import { addMessage } from '@/store/slices/chat/chatSlice';

import type { Message } from '@/app/chat/types';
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
  dispatch,
  handleCreateChat,
}: UseSendMessageProps) => {
  const sendMessage = (text: string) => {
    const socket = getSocket();
    if (!socket || !socket.connected) {
      toast.error('Соединение не установлено');
      return;
    }

    if (!userID) {
      toast.error('Пользователь не авторизован или ID не получен');
      return;
    }

    const optimisticMessage: Message = {
      id: `temp_${Date.now()}`,
      chatId: currentChatId || '',
      senderId: userID,
      text,
      read: false,
      createdAt: new Date().toISOString(),
      messageType: MessageTypeEnum.USER,
    };

    dispatch(
      addMessage({
        message: optimisticMessage,
        userId: userID,
        customerId: Number(userID),
      }),
    );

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
      messageType: MessageTypeEnum.USER,
    });
  };

  return sendMessage;
};

export default useSendMessage;