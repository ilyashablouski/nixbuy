import { useContext } from 'react';
import { toast } from 'react-toastify';

import { SocketContext } from '@/app/wrapper';
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import { selectCurrentChatId, setCurrentChatId } from '@/store/slices/chat/chatSlice';

import type { IAnnouncementInfo } from '@/app/create-announcement/types';

interface User {
  id: number;
  name: string;
  avatar: string | null;
}

interface UseSendSystemMessageProps {
  product: IAnnouncementInfo | null;
  userID: string | null;
  handleCreateChat: (user: User, initialMessage: string) => Promise<string | null>;
}

interface SystemMessage {
  id: string;
  chatId: string;
  text: string;
  messageType: 'system';
  createdAt: string;
}

const useSendSystemMessage = ({
  product,
  userID,
  handleCreateChat,
}: UseSendSystemMessageProps) => {
  const dispatch = useAppDispatch();

  const socket = useContext(SocketContext);
  const currentChatId = useAppSelector(selectCurrentChatId);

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

    let finalChatId = chatId || currentChatId;

    if (!finalChatId) {
      finalChatId = await handleCreateChat(
        {
          id: product.owner.id,
          name: product.owner.name,
          avatar: product.owner.avatar || '',
        },
        'Начало сделки',
      );

      if (finalChatId) {
        dispatch(setCurrentChatId(finalChatId));
      }
    }

    if (!finalChatId) {
      toast.error('Не удалось определить ID чата');
      return;
    }

    socket.emit('system:message', {
      chatId: finalChatId,
      defaultText: null,
      roleSpecificTexts: {
        buyer: buyerMessageText,
        seller: sellerMessageText,
      },
    });

    const systemMessage: SystemMessage = {
      id: Date.now().toString(),
      chatId: finalChatId,
      text: buyerMessageText || sellerMessageText,
      messageType: 'system',
      createdAt: new Date().toISOString(),
    };
    dispatch({ type: 'chat/addSystemMessage', payload: systemMessage });

    return finalChatId;
  };

  return sendSystemMessage;
};

export default useSendSystemMessage;