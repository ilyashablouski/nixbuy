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

  const supportChat = useAppSelector(selectSupportChat);
  const normalMessages = useAppSelector(selectMessagesByChatId(chat.id));
  const dispatch = useAppDispatch();

  const isSupport = chat.chatType === SUPPORT_CHAT_TYPE;
  const messages = isSupport ? supportChat.messages : normalMessages;

  const containerRef = useChatAutoScroll(messages.length);

  const currentChat = isSupport ? { ...supportChat, online: true, avatar: '' } : chat;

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

    socket.on(SubscribeEventEnum.GetMessages, handleGetMessages);
    socket.on(SubscribeEventEnum.CreateMessage, handleNewMessage);
    socket.on(EmitEventEnum.CreateMessageWithFile, handleNewMessage);
    socket.on(EmitEventEnum.NewMessage, handleNewMessage);
    socket.emit(SubscribeEventEnum.GetMessages, { chatId: chat.id });

    return () => {
      socket.off(SubscribeEventEnum.GetMessages, handleGetMessages);
      socket.off(SubscribeEventEnum.CreateMessage, handleNewMessage);
      socket.off(EmitEventEnum.CreateMessageWithFile, handleNewMessage);
      socket.off(EmitEventEnum.NewMessage, handleNewMessage);
    };
  }, [chat.id, chat.customerId, dispatch, isSupport, user?.id, socket]);

  if (!user?.id) {
    return null;
  }

  return (
    <div className={styles.chat}>
      <div className={styles.chat_header}>
        <ChatHeader
          chatName={currentChat?.name || ''}
          avatar={currentChat?.avatar || ''}
          online={currentChat.owner?.online ?? false}
          onBack={onBack}
          className={styles.chatHeaderWithRadius}
          timer={timer}
          isPurchaseProcess={isPurchaseProcess}
        />
      </div>
      <div className={styles.messages_list}>
        {messages.length === 0 ? (
          <div className={styles.no_messages}>Напишите продавцу, чтобы начать диалог</div>
        ) : (
          <MessagesList
            chatId={chat.id}
            messages={messages}
            ownerId={chat.owner ? String(chat.owner.id) : ''}
            containerRef={containerRef}
          />
        )}
      </div>
      <div className={styles.input_area}>
        <ChatInput
          chatId={chat.id}
          senderId={String(user.id)}
          sendMessage={sendMessage}
          className={styles.inputChatWithBorder}
          chatType={chat.chatType}
        />
      </div>
    </div>
  );
};

export default ChatMessagesForAnnouncements;
