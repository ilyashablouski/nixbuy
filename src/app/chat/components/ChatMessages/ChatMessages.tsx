'use client';
import React, { useContext, useEffect, useMemo } from 'react';
import { toast } from 'react-toastify';

import styles from './ChatMessages.module.scss';
import ChatHeader from '../ChatHeader/ChatHeader';
import { SUPPORT_CHAT_TYPE } from '../constants';
import ChatInput from '../InputChat';
import MessagesList from '../MesageList';
import { EmitEventEnum, SubscribeEventEnum } from '@/app/api/chat/events';
import { SocketContext } from '@/app/wrapper';
import { usePurchaseTimers } from '@/hooks/chat/usePurchaseTimers';
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import { selectChats, setActiveChat } from '@/store/slices/chat/chatListSlice';
import { addMessage, setMessages, selectMessagesByChatId } from '@/store/slices/chat/chatSlice';
import {
  addMessageToSupportChat,
  setSupportChatMessages,
  selectSupportChat,
} from '@/store/slices/chat/supportChatSlice';
import { selectEndDateTimeFromServer, selectIsPurchaseProcess, setEndDateTimeFromServer, setIsPurchaseProcess } from '@/store/slices/payments/paymentsSlice';
import { selectUser } from '@/store/slices/user/userSlice';

import type {
  ExtendedChatMessagesProps,
  GetMessagesPayload,
  CreateMessagePayload,
} from '../../types';

const ChatMessages = ({ chat, onBack, mySales, myPurchases }: ExtendedChatMessagesProps) => {
  const user = useAppSelector(selectUser);
  const socket = useContext(SocketContext);

  const supportChat = useAppSelector(selectSupportChat);
  const normalMessages = useAppSelector(selectMessagesByChatId(chat.id));
  const dispatch = useAppDispatch();

  const isSupport = chat.chatType === SUPPORT_CHAT_TYPE;
  const messages = isSupport ? supportChat.messages : normalMessages;

  const chats = useAppSelector(selectChats);

  const endDateTimeFromServer = useAppSelector(selectEndDateTimeFromServer);
  const isPurchaseProcess = useAppSelector(selectIsPurchaseProcess);

  const { time } = usePurchaseTimers(endDateTimeFromServer);

  const currentChat = useMemo(() => {
    return isSupport
      ? { ...supportChat, online: true, avatar: '' }
      : chats.find((c) => c.id === chat.id) || {
        name: '',
        avatar: '',
        online: false,
      };
  }, [isSupport, supportChat, chats, chat.id]);

  useEffect(() => {
    dispatch(setActiveChat(chat.id));

    return () => {
      dispatch(setActiveChat(null));
    };
  }, [chat.id, dispatch, socket]);

  useEffect(() => {
    if (!user?.id) {
      toast.error('Пользователь не авторизован');
      return;
    }

    if (!socket) return;

    const handleNewMessage = (payload: CreateMessagePayload) => {
      if (!payload?.ok || !payload.data?.message) {
        toast.error(payload?.message || 'Ошибка получения сообщения');
        return;
      }

      const message = payload.data.message;
      if (message.chatId === chat.id) {
        if (isSupport) {
          dispatch(addMessageToSupportChat(message));
        } else {
          if (typeof chat.customerId !== 'number') {
            toast.error('Отсутствует customerId для чата');
            return;
          } else if (message.messageType === 'system' && user.id !== Number(message.to)) {
            // после подтверждения данных продавцом, рендерится сообщение спокупателя.
            // эта проверка не рендерит его
            return;
          }
          dispatch(
            addMessage({
              message,
              userId: String(user.id),
              customerId: chat.customerId,
            }),
          );
        }
      }

      socket.emit(SubscribeEventEnum.GetChat, { chatId: chat.id });
      socket.emit(SubscribeEventEnum.GetChats);

    };

    const handleGetMessages = (payload: GetMessagesPayload) => {
      if (!payload?.ok || !Array.isArray(payload.data?.messages)) {
        toast.error(payload?.message || 'Ошибка загрузки сообщений');
        return;
      }

      if (isSupport) {
        dispatch(setSupportChatMessages(payload.data.messages));
      } else {
        if (typeof chat.customerId !== 'number') {
          toast.error('Отсутствует customerId для чата');
          return;
        }
        dispatch(
          setMessages({
            chatId: chat.id,
            messages: payload.data.messages,
            userId: String(user.id),
            customerId: chat.customerId,
          }),
        );
      }
    };

    const handleDisputeUpdate = () => {
      socket.emit(SubscribeEventEnum.GetChat, { chatId: chat.id });
    }

    socket.on(SubscribeEventEnum.DisputeInitiated, handleDisputeUpdate);
    socket.on(SubscribeEventEnum.CreateMessage, handleNewMessage);
    socket.on(EmitEventEnum.CreateMessageWithFile, handleNewMessage);
    socket.on(SubscribeEventEnum.GetMessages, handleGetMessages);
    socket.emit(SubscribeEventEnum.GetMessages, { chatId: chat.id });

    return () => {
      socket.off(SubscribeEventEnum.DisputeInitiated, handleDisputeUpdate);
      socket.off(SubscribeEventEnum.CreateMessage, handleNewMessage);
      socket.off(EmitEventEnum.CreateMessageWithFile, handleNewMessage);
      socket.off(SubscribeEventEnum.GetMessages, handleGetMessages);
    };
  }, [chat.id, chat.customerId, dispatch, isSupport, user?.id, socket]);

  useEffect(() => {
    const currentSale = mySales?.find((sale: any) => sale.id === chat.productId);
    const currentPurchase = myPurchases?.find((purchase: any) => purchase.id === chat.productId);

    const setPurchaseProcess = () => {
      if (currentPurchase && !!currentPurchase.confirmation || currentSale && !!currentSale.confirmation) {
        dispatch(setIsPurchaseProcess(true));
      } else {
        dispatch(setIsPurchaseProcess(false));
      }
    }

    const setTimer = () => {
      if (currentSale && currentSale?.confirmation?.type === "in_progress" ||
        currentPurchase && currentPurchase?.confirmation?.type === "in_progress"
      ) {
        const endDate = currentSale?.confirmation?.endDate || currentPurchase?.confirmation?.endDate;
        dispatch(setEndDateTimeFromServer(endDate));
      } else {
        dispatch(setEndDateTimeFromServer(null));
      }
    }

    setPurchaseProcess();
    setTimer();
  }, [chat.productId, myPurchases, mySales]);

  if (!user?.id) {
    return null;
  }

  return (
    <div className={styles.chat}>
      <div className={styles.chat_header}>
        <ChatHeader
          chatName={currentChat?.name || ''}
          avatar={currentChat?.avatar || ''}
          online={currentChat?.online ?? false}
          onBack={onBack}
          isPurchaseProcess={isPurchaseProcess}
          timer={time}
        />
      </div>
      <div className={styles.messages_list}>
        <MessagesList
          chatId={chat.id}
          messages={messages}
        />
      </div>
      <div className={styles.input_area}>
        <ChatInput chatId={chat.id} senderId={String(user.id)} chatType={chat.chatType} />
      </div>
    </div>
  );
};

export default ChatMessages;
