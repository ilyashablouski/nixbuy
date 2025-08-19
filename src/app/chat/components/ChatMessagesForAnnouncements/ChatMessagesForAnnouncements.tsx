'use client';
import React, { useContext, useEffect } from 'react';
import { toast } from 'react-toastify';

import styles from './ChatMessagesForAnnouncements.module.scss';
import ChatHeader from '../ChatHeader/ChatHeader';
import { SUPPORT_CHAT_TYPE } from '../constants';
import ChatInput from '../InputChat';
import MessagesList from '../MesageList';
import { SubscribeEventEnum } from '@/app/api/chat/events';
import { SocketContext } from '@/app/wrapper';
import { useChatAutoScroll } from '@/hooks/chat/useChatAutoScroll';
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import { setActiveChat } from '@/store/slices/chat/chatListSlice';
import { setMessages } from '@/store/slices/chat/chatSlice';
import { selectSupportChat } from '@/store/slices/chat/supportChatSlice';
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
  // const normalMessages = useAppSelector(selectMessagesByChatId(chat.id));
  const normalMessages = chat.messages;
  const dispatch = useAppDispatch();

  const { containerRef, scrollToLast } = useChatAutoScroll();

  const isSupport = chat.chatType === SUPPORT_CHAT_TYPE;
  const messages = isSupport ? supportChat.messages : normalMessages;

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

    socket.on(SubscribeEventEnum.GetMessages, handleGetMessages);
    socket.emit(SubscribeEventEnum.GetMessages, { chatId: chat.id });

    return () => {
      // socket.off(SubscribeEventEnum.GetMessages, handleGetMessages);
    };
  }, [chat.id, chat.customerId, dispatch, isSupport, user?.id, socket]);

  // const messagesContainerRef = useRef<HTMLDivElement>(null);
  // const scrollToLast = useCallback(() => {
  //   const el = messagesContainerRef.current;
  //   if (!el) return;
  //   // column-reverse on inner messages container => top: 0 is visual bottom
  //   el.scrollTo({ top: 0, behavior: 'smooth' });
  // }, []);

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
          onMessageSent={scrollToLast}
        />
      </div>
    </div>
  );
};

export default ChatMessagesForAnnouncements;
