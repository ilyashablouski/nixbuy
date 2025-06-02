import { Dispatch } from '@reduxjs/toolkit';
import { useContext } from 'react';
import { toast } from 'react-toastify';

import { SubscribeEventEnum } from '@/app/api/chat/events';
import { MessageTypeEnum } from '@/app/chat/types';
import { SocketContext } from '@/app/wrapper';

import type { IAnnouncementInfo } from '@/app/create-announcement/types';

interface UseSendSystemMessageProps {
  currentChatId: string | null;
  setCurrentChatId: (chatId: string | null) => void;
  product: IAnnouncementInfo | null;
  userID: string | null;
  dispatch: Dispatch;
}

const useSendSystemMessage = ({
  currentChatId,
  product,
  userID,
}: UseSendSystemMessageProps) => {
  const socket = useContext(SocketContext);

  const sendSystemMessage = async (
    buyerMessageText: string,
    sellerMessageText: string,
    options: { operatorCheck: boolean; insurance: boolean },
    chatId: string | null = null,
  ) => {
    if (!socket || !socket.connected) {
      toast.error('Соединение не установлено');
      return;
    }

    if (!userID || !product || !product.owner) {
      toast.error('Ошибка: пользователь или товар не определены');
      return;
    }

    const finalChatId = currentChatId || (await new Promise<string>((resolve) => {
      const checkChatId = setInterval(() => {
        if (currentChatId) {
          clearInterval(checkChatId);
          resolve(currentChatId);
        }
      }, 100);
      setTimeout(() => {
        clearInterval(checkChatId);
        resolve(null!);
      }, 5000);
    })) || chatId;

    if (!finalChatId) {
      toast.error('Не удалось определить ID чата');
      return;
    }

    if (buyerMessageText) {
      const buyerMessagePayload = {
        chatId: finalChatId,
        text: buyerMessageText,
        messageType: MessageTypeEnum.SYSTEM,
      };
      socket.emit(SubscribeEventEnum.CreateMessage, buyerMessagePayload);
      socket.on(SubscribeEventEnum.CreateMessage, (p) => {
        console.log(p)
      })
    }

    if (sellerMessageText) {
      const sellerMessagePayload = {
        chatId: finalChatId,
        text: sellerMessageText,
        messageType: MessageTypeEnum.SYSTEM,
      };
      socket.emit(SubscribeEventEnum.CreateMessage, sellerMessagePayload);
    }
  };

  return sendSystemMessage;
};

export default useSendSystemMessage;