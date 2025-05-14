import { Dispatch } from '@reduxjs/toolkit';
import { toast } from 'react-toastify';

import { SubscribeEventEnum } from '@/app/api/chat/events';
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
  setCurrentChatId,
  product,
  userID,
  dispatch,
}: UseSendSystemMessageProps) => {
  const sendSystemMessage = async (buyerMessageText: string, sellerMessageText: string) => {
    const socket = getSocket();
    if (!socket || !socket.connected) {
      toast.error('Соединение не установлено');
      return;
    }

    if (!currentChatId && product?.owner) {
      const messagePayload = {
        chatId: null,
        text: buyerMessageText,
        to: product.owner.id,
        productId: product.id,
        type: 'product_chat',
        senderId: 'system',
        messageType: MessageTypeEnum.SYSTEM,
      };

      socket.emit(SubscribeEventEnum.CreateMessage, messagePayload);

      await new Promise<void>((resolve, reject) => {
        socket.once(SubscribeEventEnum.CreateMessage, (payload) => {
          if (payload.ok && payload.data.chat) {
            setCurrentChatId(payload.data.chat.id);
            const buyerSystemMessage: Message = {
              id: `system_${Date.now()}`,
              chatId: payload.data.chat.id,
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

            const sellerMessagePayload = {
              chatId: payload.data.chat.id,
              text: sellerMessageText,
              senderId: 'system',
              messageType: MessageTypeEnum.SYSTEM,
            };
            socket.emit(SubscribeEventEnum.CreateMessage, sellerMessagePayload);

            const sellerSystemMessage: Message = {
              id: `system_seller_${Date.now()}`,
              chatId: payload.data.chat.id,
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

            resolve();
          } else {
            toast.error('Не удалось создать чат');
            reject(new Error(payload.message || 'Ошибка создания чата'));
          }
        });
      });
    } else {
      const buyerMessagePayload = {
        chatId: currentChatId,
        text: buyerMessageText,
        senderId: 'system',
        messageType: MessageTypeEnum.SYSTEM,
      };
      socket.emit(SubscribeEventEnum.CreateMessage, buyerMessagePayload);

      const buyerSystemMessage: Message = {
        id: `system_${Date.now()}`,
        chatId: currentChatId!,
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

      const sellerMessagePayload = {
        chatId: currentChatId,
        text: sellerMessageText,
        senderId: 'system',
        messageType: MessageTypeEnum.SYSTEM,
      };
      socket.emit(SubscribeEventEnum.CreateMessage, sellerMessagePayload);

      const sellerSystemMessage: Message = {
        id: `system_seller_${Date.now()}`,
        chatId: currentChatId!,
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