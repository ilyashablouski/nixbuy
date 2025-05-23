'use client';
import React, { useEffect, useMemo } from 'react';
import { toast } from 'react-toastify';

import styles from './ChatMessagesForAnnouncements.module.scss';
import ChatHeader from '../ChatHeader/ChatHeader';
import { SUPPORT_CHAT_TYPE } from '../constants';
import ChatInput from '../InputChat';
import MessagesList from '../MesageList';
import { SubscribeEventEnum } from '@/app/api/chat/events';
import { getSocket } from '@/app/api/chat/socket';
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import { selectChats, setActiveChat } from '@/store/slices/chat/chatListSlice';
import { addMessage, setMessages, selectMessagesByChatId } from '@/store/slices/chat/chatSlice';
import { addMessageToSupportChat, selectSupportChat } from '@/store/slices/chat/supportChatSlice';
import { selectUser } from '@/store/slices/user/userSlice';

import type {
  Message,
  ExtendedChatMessagesProps,
  CreateMessagePayload,
  GetMessagesPayload,
} from '../../types';

interface ExtendedChatMessagesPropsWithSend extends ExtendedChatMessagesProps {
  sendMessage: (text: string) => void;
  timer?: number | null;
  timerDuration?: number;
}

const ChatMessagesForAnnouncements = ({
  chat,
  onBack,
  sendMessage,
  timer,
  timerDuration,
}: ExtendedChatMessagesPropsWithSend) => {
  const user = useAppSelector(selectUser);
  const supportChat = useAppSelector(selectSupportChat);
  const normalMessages = useAppSelector(selectMessagesByChatId(chat.id));
  const dispatch = useAppDispatch();

  const chats = useAppSelector(selectChats);

  const isSupport = chat.chatType === SUPPORT_CHAT_TYPE;
  const messages = isSupport ? supportChat.messages : normalMessages;

  const currentChat = useMemo(() => {
    return isSupport
      ? { ...supportChat, online: true, avatar: '' }
      : chats.find((c) => c.id === chat.id) || {
          name: chat.name || '',
          avatar: chat.avatar || '',
          online: false,
        };
  }, [isSupport, supportChat, chats, chat.id, chat.name, chat.avatar]);

  useEffect(() => {
    dispatch(setActiveChat(chat.id));

    return () => {
      dispatch(setActiveChat(null));
    };
  }, [chat.id, dispatch]);

  useEffect(() => {
    if (!user?.id) {
      return;
    }

    const socket = getSocket();
    if (!socket) {
      toast.error('Соединение не установлено');
      return;
    }

    if (!chat.id) {
      return;
    }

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
    };

    const handleGetMessages = (payload: GetMessagesPayload) => {
      if (!payload?.ok || !Array.isArray(payload.data?.messages)) {
        toast.error(payload?.message || 'Ошибка загрузки сообщений');
        return;
      }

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
    };

    socket.on(SubscribeEventEnum.CreateMessage, handleNewMessage);
    socket.on(SubscribeEventEnum.GetMessages, handleGetMessages);
    socket.emit(SubscribeEventEnum.GetMessages, { chatId: chat.id });

    return () => {
      socket.off(SubscribeEventEnum.CreateMessage, handleNewMessage);
      socket.off(SubscribeEventEnum.GetMessages, handleGetMessages);
    };
  }, [chat.id, chat.customerId, dispatch, isSupport, user?.id]);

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
          className={styles.chatHeaderWithRadius}
          timer={timer}
          timerDuration={timerDuration}
        />
      </div>
      <div className={styles.messages_list}>
        {messages.length === 0 ? (
          <div className={styles.no_messages}>Напишите продавцу, чтобы начать диалог</div>
        ) : (
          <MessagesList
            chatId={chat.id}
            messages={messages.map((msg: Message) => ({
              id: msg.id,
              text: msg.text,
              createdAt: msg.createdAt ?? new Date().toISOString(),
              senderId: msg.senderId,
              read: msg.read,
              chatId: msg.chatId,
              messageType: msg.messageType,
            }))}
            ownerId={chat.owner ? String(chat.owner.id) : ''}
          />
        )}
      </div>
      <div className={styles.input_area}>
        <ChatInput
          chatId={chat.id}
          senderId={String(user.id)}
          sendMessage={sendMessage}
          className={styles.inputChatWithBorder}
        />
      </div>
    </div>
  );
};

export default ChatMessagesForAnnouncements;
