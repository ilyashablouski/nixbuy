import { Dispatch } from '@reduxjs/toolkit';
import { toast } from 'react-toastify';

// import { SubscribeEventEnum } from '@/app/api/chat/events';
import { getSocket } from '@/app/api/chat/socket';
import { MessageTypeEnum } from '@/app/chat/types';
import { addMessage } from '@/store/slices/chat/chatSlice';

import type { Message } from '@/app/chat/types';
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
  dispatch,
}: UseSendSystemMessageProps) => {
  const sendSystemMessage = async (
    buyerMessageText: string,
    sellerMessageText: string,
    // options: { operatorCheck: boolean; insurance: boolean },
    chatId: string | null = null,
  ) => {
    const socket = getSocket();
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
      // const buyerMessagePayload = {
      //   chatId: finalChatId,
      //   text: buyerMessageText,
      //   senderId: 'system',
      //   messageType: MessageTypeEnum.SYSTEM,
      // };
      // socket.emit(SubscribeEventEnum.CreateMessage, buyerMessagePayload);

      const buyerSystemMessage: Message = {
        id: `system_buyer_${Date.now()}`,
        chatId: finalChatId,
        senderId: 'system',
        text: buyerMessageText,
        createdAt: new Date().toISOString(),
        messageType: MessageTypeEnum.SYSTEM,
      };
      dispatch(
        addMessage({
          message: buyerSystemMessage,
          userId: String(userID),
          customerId: Number(userID),
        }),
      );
    }

    if (sellerMessageText) {
      // const sellerMessagePayload = {
      //   chatId: finalChatId,
      //   text: sellerMessageText,
      //   senderId: 'system',
      //   messageType: MessageTypeEnum.SYSTEM,
      // };
      // socket.emit(SubscribeEventEnum.CreateMessage, sellerMessagePayload);

      const sellerSystemMessage: Message = {
        id: `system_seller_${Date.now()}`,
        chatId: finalChatId,
        senderId: 'system',
        text: sellerMessageText,
        createdAt: new Date().toISOString(),
        messageType: MessageTypeEnum.SYSTEM,
      };
      dispatch(
        addMessage({
          message: sellerSystemMessage,
          userId: String(userID),
          customerId: Number(userID),
        }),
      );
    }
  };

  return sendSystemMessage;
};

export default useSendSystemMessage;