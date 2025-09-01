import React, { useContext, useEffect, memo } from 'react';

import styles from './ChatList.module.scss';
import ChatCard from '../ChatCard';
import { SUPPORT_CHAT_TYPE } from '../constants';
import { EmitEventEnum, SubscribeEventEnum } from '@/app/api/chat/events';
import { SocketContext } from '@/app/wrapper';
import { useChatLogic } from '@/hooks/chat';
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import { setIsDisputeStarted, setMessages } from '@/store/slices/chat/chatSlice';
import { authedUser } from '@/store/slices/user/userSlice';

import type { ChatListProps, ChatType } from '../../types';

const ChatList = ({ chats, activeChatId, onSelect }: ChatListProps) => {
  const socket = useContext(SocketContext);
  const dispatch = useAppDispatch();
  const { startHeartbeat, stopHeartbeat, setActiveChatId } = useChatLogic();
  
  // Подписываемся на статусы пользователей из newChatSlice
  const userStatuses = useAppSelector((state) => state.newChat?.userStatuses || {});
  const user = useAppSelector(authedUser);
  const currentUserId = user?.id;

  // Чаты уже приходят отсортированными из useChatLogic

  useEffect(() => {
    if (socket && activeChatId) {

      socket.emit(EmitEventEnum.ActivateChat, { chatId: activeChatId });
      startHeartbeat(activeChatId);
      socket.emit(EmitEventEnum.GetChat, { chatId: activeChatId });

      socket.on(SubscribeEventEnum.GetChat, (payload: any) => {
        if (!payload?.ok || !payload.data) {
          console.error('[ERROR] Ошибка получения чатов:', payload?.message);
          return;
        }

        // Используем только новую архитектуру
        const chat = payload.data.chat;
        const userId = currentUserId;
        const customerId = chat.otherParticipantId;
        
        dispatch(
          setMessages({
            chatId: chat.id,
            messages: payload.data.messages,
            userId: String(userId),
            customerId: customerId,
          }),
        );

        socket.emit(SubscribeEventEnum.GetChats);
      });
    }

    return () => {
      if (socket && activeChatId) {
        stopHeartbeat();
        socket.emit(EmitEventEnum.DeactivateChat, { chatId: activeChatId });
        dispatch(setIsDisputeStarted(false));
        socket.off(SubscribeEventEnum.GetChat);

      }
    }
  }, [activeChatId, socket]);

  const onSelectChat = (id: string) => {
    onSelect(id);
    setActiveChatId(id);
    if (socket) {
      // Сразу загружаем сообщения выбранного чата
      socket.emit(SubscribeEventEnum.GetMessages, { chatId: id });
      socket.emit(SubscribeEventEnum.GetChats);
    }
  }

  return (
    <div className={styles.chat_list}>
      {chats.map((chat: ChatType) => {
        // Определяем ID собеседника из новой архитектуры
        const otherUserId = chat?.otherParticipantId;
        
        // Получаем актуальный статус онлайн из Redux
        const isOnline = otherUserId ? (userStatuses[otherUserId] ?? chat?.otherParticipant?.online ?? false) : false;
        
        // Используем только новую архитектуру
        const chatName = chat?.otherParticipant?.name || '';
        const chatAvatar = chat?.otherParticipant?.avatar || '';
        
        return (
          <ChatCard
            key={chat.id}
            chatId={chat.id}
            chatName={chatName}
            message={chat.messages[0]}
            unreadCount={chat.unreadCount}
            isActive={chat.id === activeChatId}
            onClick={() => onSelectChat(chat.id)}
            avatar={chatAvatar}
            online={isOnline}
            isSupport={chat.chatType === SUPPORT_CHAT_TYPE}
          />
        );
      })}
    </div>
  );
};

export default memo(ChatList);
