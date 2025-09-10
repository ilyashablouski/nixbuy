'use client';
import classNames from 'classnames';
import React, { useContext, useEffect, useMemo, useRef } from 'react';

import styles from './ChatMessages.module.scss';
import ChatHeader from '../ChatHeader/ChatHeader';
import { SUPPORT_CHAT_TYPE } from '../constants';
import ChatInput from '../InputChat';
import MessagesList from '../MesageList';
import MessagesSkeleton from '../MessagesSkeleton';
import { SubscribeEventEnum } from '@/app/api/chat/events';
import { SocketContext } from '@/app/wrapper';
import { useChatAutoScroll } from '@/hooks/chat/useChatAutoScroll';
import useWindowWidth from '@/hooks/useWindowWidth';
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import { selectChatById, setActiveChat } from '@/store/slices/chat/chatListSlice';
import { selectMessagesByChatId, setMessages } from '@/store/slices/chat/chatSlice';
import { selectSupportChat, setSupportChatMessages } from '@/store/slices/chat/supportChatSlice';
import {
  selectIsPurchaseProcess,
  setEndDateTimeFromServer,
  setIsPurchaseProcess,
} from '@/store/slices/payments/paymentsSlice';
import { selectUser } from '@/store/slices/user/userSlice';

import type { GetMessagesPayload, OptimizedChatMessagesProps } from '../../types';

interface ExtendedChatMessagesProps extends OptimizedChatMessagesProps {
  productId?: string;
  targetUserId?: number;
  targetUserName?: string;
  targetUserAvatar?: string | null;
}

const ChatMessages = ({
  activeChatId,
  onBack,
  productId,
  targetUserId,
  targetUserName,
  targetUserAvatar,
}: ExtendedChatMessagesProps) => {
  const windowWidth = useWindowWidth();
  const user = useAppSelector(selectUser);
  const socket = useContext(SocketContext);

  // Ref для хранения актуального activeChatId (избегаем race conditions)
  const currentChatIdRef = useRef(activeChatId);

  // Получаем данные чата из Redux по ID (может быть null для нового чата)
  // ВАЖНО: всегда вызываем селектор, даже если нет activeChatId, чтобы не нарушать правила хуков
  const chat = useAppSelector(selectChatById(activeChatId || ''));
  const supportChat = useAppSelector(selectSupportChat);
  const normalMessages = useAppSelector(selectMessagesByChatId(activeChatId || ''));
  const dispatch = useAppDispatch();

  // Подписываемся на статусы пользователей из newChatSlice
  const userStatuses = useAppSelector((state) => state.newChat?.userStatuses || {});
  const isPurchaseProcess = useAppSelector(selectIsPurchaseProcess);

  // Определяем, нужна ли загрузка (только если сообщений нет в кеше)
  const hasMessages = normalMessages.length > 0;
  const [isLoadingMessages, setIsLoadingMessages] = React.useState(!!activeChatId && !hasMessages);

  const isSupport = chat?.chatType === SUPPORT_CHAT_TYPE;
  // Если нет activeChatId, используем пустой массив сообщений
  const messages = !activeChatId ? [] : isSupport ? supportChat.messages : normalMessages;

  // Debug logging для отслеживания обновлений сообщений
  React.useEffect(() => {
    console.log('[ChatMessages] Messages updated:', {
      chatId: activeChatId,
      messagesCount: messages.length,
      isSupport,
      normalMessagesCount: normalMessages.length,
      supportMessagesCount: supportChat.messages.length,
    });
  }, [messages.length, activeChatId, isSupport, normalMessages.length, supportChat.messages.length]);

  const containerRef = useChatAutoScroll(messages.length);

  // Определяем ID собеседника из новой архитектуры
  const otherUserId = chat?.otherParticipantId;

  // Получаем актуальный статус онлайн из Redux
  const isOnline = otherUserId
    ? (userStatuses[otherUserId] ?? chat?.otherParticipant?.online ?? false)
    : false;

  const currentChat = useMemo(() => {
    if (isSupport) {
      return { ...supportChat, online: true, avatar: '' };
    }

    // Используем только новую архитектуру
    return {
      ...chat,
      online: isOnline,
    };
  }, [chat, isSupport, supportChat, isOnline]);

  // Обновляем ref при изменении activeChatId
  useEffect(() => {
    currentChatIdRef.current = activeChatId;
    // При смене чата показываем скелетон если нет кешированных сообщений
    setIsLoadingMessages(!!activeChatId && !hasMessages);
  }, [activeChatId, hasMessages]);

  // Отслеживаем изменения количества сообщений чтобы скрыть скелетон
  useEffect(() => {
    if (normalMessages.length > 0) {
      setIsLoadingMessages(false);
    }
  }, [normalMessages.length]);

  // WebSocket обработчики и другие эффекты
  useEffect(() => {
    if (activeChatId) {
      dispatch(setActiveChat(activeChatId));
    }

    // Блокируем скролл только если это мобильный чат и есть onBack (значит это полноэкранный мобильный чат)
    if (windowWidth && windowWidth <= 768 && onBack) {
      console.log('[ChatMessages] Blocking scroll for mobile fullscreen chat');
      document.body.style.overflow = 'hidden';
      document.body.classList.add('mobile-chat-opened');
      window.scrollTo({
        top: 0,
      });
    }

    return () => {
      if (activeChatId) {
        dispatch(setActiveChat(null));
      }
      // Восстанавливаем скролл только если мы его блокировали
      if (windowWidth && windowWidth <= 768 && onBack) {
        console.log('[ChatMessages] Restoring scroll for mobile fullscreen chat');
        document.body.style.overflow = 'auto';
        document.body.classList.remove('mobile-chat-opened');
      }
    };
  }, [activeChatId, dispatch, windowWidth, onBack]);

  useEffect(() => {
    if (!user?.id || !socket) {
      return;
    }

    // Если нет activeChatId, не загружаем сообщения
    if (!activeChatId) {
      setIsLoadingMessages(false);
      return;
    }

    // Закомментировано - функция больше не используется после удаления дублирующего обработчика
    // const handleNewMessage = (payload: any) => {
    //   const message = payload.data?.message || payload.data;

    //   if (!payload?.ok || !message) {
    //     return;
    //   }

    //   // Проверяем что сообщение для текущего чата
    //   if (message.chatId === currentChatIdRef.current) {
    //     if (isSupport) {
    //       dispatch(addMessageToSupportChat(message));
    //     } else {
    //       // Проверяем системные сообщения
    //       if (message.messageType === 'system' && user.id !== Number(message.to)) {
    //         return;
    //       }

    //       dispatch(
    //         addMessage({
    //           message,
    //           userId: String(user.id),
    //           customerId: chat?.otherParticipantId || 0,
    //         }),
    //       );
    //     }

    //     // Обновляем список чатов
    //     socket.emit(SubscribeEventEnum.GetChats);
    //   }
    // };

    const handleGetMessages = (payload: GetMessagesPayload) => {
      if (!payload?.ok || !Array.isArray(payload.data?.messages)) {
        return;
      }

      const currentChatId = currentChatIdRef.current;

      if (isSupport) {
        dispatch(setSupportChatMessages(payload.data.messages));
        setIsLoadingMessages(false);
      } else if (chat && chat.id === currentChatId) {
        const participantId = chat.otherParticipantId;

        if (typeof participantId === 'number') {
          dispatch(
            setMessages({
              chatId: currentChatId,
              messages: payload.data.messages,
              userId: String(user.id),
              customerId: participantId,
            }),
          );
          setIsLoadingMessages(false);
        }
      }
    };

    // Закомментировано - обработчик дублирует функционал из useChatSocketHandlers
    // socket.onAny((eventName, ...args) => {
    //   if (eventName === 'message:new') {
    //     handleNewMessage(args[0]);
    //   }
    // });

    socket.on(SubscribeEventEnum.GetMessages, handleGetMessages);

    // Загружаем сообщения
    console.log('[ChatMessages] Loading messages for chat:', activeChatId);
    socket.emit(SubscribeEventEnum.GetMessages, { chatId: activeChatId });

    return () => {
      socket.off(SubscribeEventEnum.GetMessages);
      // Закомментировано вместе с onAny выше
      // if (socket.offAny) {
      //   socket.offAny();
      // }
    };
  }, [activeChatId, user?.id, socket, chat?.id, isSupport, dispatch]);

  // Убираем логику покупок/продаж - не нужна в новой архитектуре participant-based
  useEffect(() => {
    dispatch(setIsPurchaseProcess(false));
    dispatch(setEndDateTimeFromServer(null));
  }, [dispatch]);

  if (!user?.id) {
    return null;
  }

  // Для нового чата (без chatId) создаем временный объект с данными
  const chatData =
    !activeChatId || !chat
      ? {
          name: targetUserName || 'Новый чат',
          avatar: targetUserAvatar || '',
          online: false,
          chatType: productId ? 'product_chat' : 'user',
        }
      : chat;

  return (
    <div className={styles.chat}>
      <div className={classNames(styles.chat_header, 'chat-header')}>
        <ChatHeader
          chatName={currentChat?.name || chatData?.name || ''}
          avatar={currentChat?.avatar || chatData?.avatar || ''}
          online={currentChat?.online ?? chatData?.online ?? false}
          onBack={onBack}
          isPurchaseProcess={isPurchaseProcess}
        />
      </div>
      <div className={classNames(styles.messages_list, 'chat-messages-list')}>
        {isLoadingMessages && normalMessages.length === 0 ? (
          <MessagesSkeleton count={6} />
        ) : (
          <MessagesList
            chatId={activeChatId}
            messages={messages}
            currentUserId={String(user.id)}
            containerRef={containerRef}
          />
        )}
      </div>
      <div className={classNames(styles.input_area, 'chat-input')}>
        <ChatInput
          chatId={activeChatId || ''}
          senderId={String(user.id)}
          chatType={chatData?.chatType || chat?.chatType}
          productId={productId}
          targetUserId={targetUserId}
        />
      </div>
    </div>
  );
};

export default ChatMessages;
