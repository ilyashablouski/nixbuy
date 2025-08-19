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
import { useChatAutoScroll } from '@/hooks/chat/useChatAutoScroll';
import { usePurchaseTimers } from '@/hooks/chat/usePurchaseTimers';
import useWindowWidth from '@/hooks/useWindowWidth';
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import { selectChats, setActiveChat } from '@/store/slices/chat/chatListSlice';
import { addMessage, selectMessagesByChatId, setMessages } from '@/store/slices/chat/chatSlice';
import {
  addMessageToSupportChat,
  selectSupportChat,
  setSupportChatMessages,
} from '@/store/slices/chat/supportChatSlice';
import {
  selectEndDateTimeFromServer,
  selectIsPurchaseProcess,
  setEndDateTimeFromServer,
  setIsPurchaseProcess,
} from '@/store/slices/payments/paymentsSlice';
import { selectUser } from '@/store/slices/user/userSlice';

import type { ExtendedChatMessagesProps, GetMessagesPayload } from '../../types';

const ChatMessages = ({ chat, onBack, mySales, myPurchases }: ExtendedChatMessagesProps) => {
  const windowWidth = useWindowWidth();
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

  const { containerRef, scrollToLast } = useChatAutoScroll();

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

    if (windowWidth && windowWidth <= 768) {
      document.body.style.overflow = 'hidden';
      window.scrollTo({
        top: 0,
      });
    }

    return () => {
      dispatch(setActiveChat(null));
      document.body.style.overflow = 'auto';
    };
  }, [chat.id, dispatch, socket, windowWidth]);

  useEffect(() => {
    if (!user?.id) {
      toast.error('Пользователь не авторизован');
      return;
    }

    if (!socket) return;

    console.log('[CHAT] Setting up socket listeners for chat:', chat.id);

    const handleNewMessage = (payload: any) => {
      console.log('[CHAT] handleNewMessage called with payload:', payload);

      // Handle both structures: payload.data.message (expected) or payload.data (actual)
      const message = payload.data?.message || payload.data;

      if (!payload?.ok || !message) {
        console.error('[CHAT] Invalid message payload:', payload);
        toast.error(payload?.message || 'Ошибка получения сообщения');
        return;
      }

      console.log('[CHAT] Processing message:', message);
      console.log('[CHAT] Current chat.id:', chat.id);
      console.log('[CHAT] Message chatId:', message.chatId);
      console.log('[CHAT] Chat IDs match:', message.chatId === chat.id);

      if (message.chatId === chat.id) {
        console.log('[CHAT] Message is for current chat, processing...');
        if (isSupport) {
          console.log('[CHAT] Adding message to support chat');
          dispatch(addMessageToSupportChat(message));
        } else {
          console.log('[CHAT] Processing regular chat message');
          console.log('[CHAT] chat.customerId:', chat.customerId, 'type:', typeof chat.customerId);
          console.log(
            '[CHAT] user.id:',
            user.id,
            'message.to:',
            message.to,
            'message.messageType:',
            message.messageType,
          );

          if (typeof chat.customerId !== 'number') {
            console.error('[CHAT] Missing customerId for chat');
            toast.error('Отсутствует customerId для чата');
            return;
          } else if (message.messageType === 'system' && user.id !== Number(message.to)) {
            console.log('[CHAT] Skipping system message not for this user');
            // после подтверждения данных продавцом, рендерится сообщение покупателя.
            // эта проверка не рендерит его
            return;
          }

          console.log('[CHAT] Dispatching addMessage with:', {
            message,
            userId: String(user.id),
            customerId: chat.customerId,
          });

          dispatch(
            addMessage({
              message,
              userId: String(user.id),
              customerId: chat.customerId,
            }),
          );
          console.log('[CHAT] Message dispatched successfully');
        }
      } else {
        console.log('[CHAT] Message is for different chat, ignoring');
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
    };

    // Debug: Add a specific listener to see ALL message:new events
    socket.on('message:new', (data) => {
      console.log('[CHAT] RAW message:new event received:', data);
    });

    socket.on(SubscribeEventEnum.DisputeInitiated, handleDisputeUpdate);
    socket.on(SubscribeEventEnum.CreateMessage, handleNewMessage);
    socket.on(EmitEventEnum.CreateMessageWithFile, handleNewMessage);
    socket.on(EmitEventEnum.NewMessage, handleNewMessage);
    socket.on(SubscribeEventEnum.GetMessages, handleGetMessages);

    console.log('[CHAT] Socket listeners registered, emitting GetMessages for chat:', chat.id);
    socket.emit(SubscribeEventEnum.GetMessages, { chatId: chat.id });

    return () => {
      socket.off('message:new');
      socket.off(SubscribeEventEnum.DisputeInitiated, handleDisputeUpdate);
      socket.off(SubscribeEventEnum.CreateMessage, handleNewMessage);
      socket.off(EmitEventEnum.CreateMessageWithFile, handleNewMessage);
      socket.off(EmitEventEnum.NewMessage, handleNewMessage);
      socket.off(SubscribeEventEnum.GetMessages, handleGetMessages);
    };
  }, [chat.id, chat.customerId, dispatch, isSupport, user?.id, socket]);

  useEffect(() => {
    const currentSale = mySales?.find((sale: any) => sale.id === chat.productId);
    const currentPurchase = myPurchases?.find((purchase: any) => purchase.id === chat.productId);

    const setPurchaseProcess = () => {
      if (
        (currentPurchase && !!currentPurchase.confirmation) ||
        (currentSale && !!currentSale.confirmation)
      ) {
        dispatch(setIsPurchaseProcess(true));
      } else {
        dispatch(setIsPurchaseProcess(false));
      }
    };

    const setTimer = () => {
      if (
        (currentSale && currentSale?.confirmation?.type === 'in_progress') ||
        (currentPurchase && currentPurchase?.confirmation?.type === 'in_progress')
      ) {
        const endDate = currentSale?.confirmation?.endDate || currentPurchase?.confirmation?.endDate;
        dispatch(setEndDateTimeFromServer(endDate));
      } else {
        dispatch(setEndDateTimeFromServer(null));
      }
    };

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
        <MessagesList chatId={chat.id} messages={messages} containerRef={containerRef} />
      </div>
      <div className={styles.input_area}>
        <ChatInput
          chatId={chat.id}
          senderId={String(user.id)}
          chatType={chat.chatType}
          onMessageSent={scrollToLast}
        />
      </div>
    </div>
  );
};

export default ChatMessages;
