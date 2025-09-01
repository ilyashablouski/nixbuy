'use client';
import React, { useContext, useEffect } from 'react';
import { toast } from 'react-toastify';

import styles from './ChatMessagesForAnnouncements.module.scss';
import ChatHeader from '../ChatHeader/ChatHeader';
import { SUPPORT_CHAT_TYPE } from '../constants';
import ChatInput from '../InputChat';
import MessagesList from '../MesageList';
import { EmitEventEnum, SubscribeEventEnum } from '@/app/api/chat/events';
import { SocketContext } from '@/app/wrapper';
import { useChatAutoScroll } from '@/hooks/chat/useChatAutoScroll';
import { useChat } from '@/hooks/chat/useChat';
import { useChatManager } from '@/hooks/chat/useChatManager';
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import { setActiveChat } from '@/store/slices/chat/chatListSlice';
import { addMessage, selectMessagesByChatId, setMessages } from '@/store/slices/chat/chatSlice';
import { addMessageToSupportChat, selectSupportChat } from '@/store/slices/chat/supportChatSlice';
import { selectUser } from '@/store/slices/user/userSlice';

import type { ExtendedChatMessagesProps, GetMessagesPayload, MessageTypeEnum } from '../../types';

interface ExtendedChatMessagesPropsWithSend extends ExtendedChatMessagesProps {
  sendMessage: (text: string | null, file?: { file: any; type: MessageTypeEnum }) => void;
  timer?: number | null;
  isPurchaseProcess: boolean;
}

const ChatMessagesForAnnouncements = ({
  chat,
  onBack,
  sendMessage,
  timer,
  isPurchaseProcess,
}: ExtendedChatMessagesPropsWithSend) => {
  const user = useAppSelector(selectUser);
  const socket = useContext(SocketContext);

  // Используем новые хуки для управления чатом
  const { isConnected } = useChatManager();
  const { 
    chat: currentChat, 
    messages, 
    otherParticipant,
    sendMessage: newSendMessage,
    isActive,
    hasMessages 
  } = useChat(chat?.id || null);

  const supportChat = useAppSelector(selectSupportChat);
  const normalMessages = useAppSelector(selectMessagesByChatId(chat.id));
  const dispatch = useAppDispatch();
  
  // Подписываемся на статусы пользователей из newChatSlice
  const userStatuses = useAppSelector((state) => state.newChat?.userStatuses || {});

  const isSupport = chat.chatType === SUPPORT_CHAT_TYPE;
  const displayMessages = isSupport ? supportChat.messages : (messages.length > 0 ? messages : normalMessages);

  const containerRef = useChatAutoScroll(displayMessages.length);

  // Определяем ID собеседника
  const otherUserId = chat?.otherParticipantId || 
    (chat?.owner && chat.owner.id !== user?.id ? chat.owner.id : chat?.customer?.id);
  
  // Получаем актуальный статус онлайн из Redux
  const isOnline = otherUserId ? (userStatuses[otherUserId] ?? chat?.otherParticipant?.online ?? false) : false;
  
  const chatForHeader = isSupport ? { ...supportChat, online: true, avatar: '' } : chat;

  useEffect(() => {
    dispatch(setActiveChat(chat.id));

    return () => {
      dispatch(setActiveChat(null));
    };
  }, [chat.id, dispatch, socket]);

  useEffect(() => {
    if (!socket || !user?.id || !chat.id) {
      return;
    }

    const handleGetMessages = (payload: GetMessagesPayload) => {
      if (!payload?.ok || !Array.isArray(payload.data?.messages)) {
        toast.error(payload?.message || 'Ошибка загрузки сообщений');
        return;
      }

      if (typeof chat.customerId !== 'number') {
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
    };

    const handleNewMessage = (payload: any) => {
      const message = payload?.data?.message || payload?.data;
      if (!payload?.ok || !message) {
        toast.error(payload?.message || 'Ошибка получения сообщения');
        return;
      }

      console.log('[ChatMessagesForAnnouncements] New message received:', {
        rawSenderId: message.senderId,
        rawFrom: message.from,
        currentUserId: user?.id,
        messageText: message.text?.substring(0, 50),
        comparison: `senderId=${message.senderId} vs currentUser=${user?.id}`,
        isSame: String(message.senderId) === String(user?.id),
        fullPayload: payload
      });

      if (message.chatId === chat.id) {
        if (isSupport) {
          dispatch(addMessageToSupportChat(message));
        } else {
          if (typeof chat.customerId !== 'number') {
            return;
          }
          // Skip system messages not intended for current user
          if (message.messageType === 'system' && user.id !== Number(message.to)) {
            return;
          }
          // Просто передаем сообщение как есть, не меняя senderId
          dispatch(
            addMessage({
              message,
              userId: String(user.id),
              customerId: chat.customerId,
            }),
          );
        }
      }

      // Keep chat metadata fresh
      socket.emit(SubscribeEventEnum.GetChat, { chatId: chat.id });
      socket.emit(SubscribeEventEnum.GetChats);
    };

    // Слушатель для новых сообщений через onAny (как в основном чате)
    socket.onAny((eventName, ...args) => {
      if (eventName === 'message:new') {
        handleNewMessage(args[0]);
      }
    });

    socket.on(SubscribeEventEnum.GetMessages, handleGetMessages);
    socket.on(SubscribeEventEnum.CreateMessage, handleNewMessage);
    socket.on(EmitEventEnum.CreateMessageWithFile, handleNewMessage);
    socket.on(EmitEventEnum.NewMessage, handleNewMessage);
    
    // Не запрашиваем сообщения здесь, они загружаются в page.tsx

    return () => {
      socket.off(SubscribeEventEnum.GetMessages, handleGetMessages);
      socket.off(SubscribeEventEnum.CreateMessage, handleNewMessage);
      socket.off(EmitEventEnum.CreateMessageWithFile, handleNewMessage);
      socket.off(EmitEventEnum.NewMessage, handleNewMessage);
      if (socket.offAny) {
        socket.offAny();
      }
    };
  }, [chat.id, chat.customerId, dispatch, isSupport, user?.id, socket]);

  if (!user?.id) {
    return null;
  }

  // Функция для отправки сообщений - используем новый хук если доступен
  const handleSendMessage = (text: string | null, file?: { file: any; type: MessageTypeEnum }) => {
    if (!text?.trim()) return;
    
    // Если новый чат активен, используем новый API
    if (isActive && newSendMessage) {
      newSendMessage(text.trim());
    } else {
      // Иначе используем старый метод
      sendMessage(text, file);
    }
  };

  return (
    <div className={styles.chat}>
      <div className={styles.chat_header}>
        <ChatHeader
          chatName={chatForHeader?.name || (otherParticipant?.user?.name) || chat?.otherParticipant?.name || ''}
          avatar={chatForHeader?.avatar || (otherParticipant?.user?.avatar) || chat?.otherParticipant?.avatar || ''}
          online={isSupport ? true : isOnline}
          onBack={onBack}
          className={styles.chatHeaderWithRadius}
          timer={timer}
          isPurchaseProcess={isPurchaseProcess}
        />
      </div>
      <div className={styles.messages_list}>
        {!isConnected && (
          <div className={styles.no_messages}>Подключение к чату...</div>
        )}
        {isConnected && displayMessages.length === 0 ? (
          <div className={styles.no_messages}>Напишите продавцу, чтобы начать диалог</div>
        ) : (
          <MessagesList
            chatId={chat.id}
            messages={displayMessages}
            ownerId={chat.owner ? String(chat.owner.id) : ''}
            currentUserId={String(user.id)}
            containerRef={containerRef}
          />
        )}
      </div>
      <div className={styles.input_area}>
        <ChatInput
          chatId={chat.id}
          senderId={String(user.id)}
          sendMessage={handleSendMessage}
          className={styles.inputChatWithBorder}
          chatType={chat.chatType}
        />
      </div>
    </div>
  );
};

export default ChatMessagesForAnnouncements;
