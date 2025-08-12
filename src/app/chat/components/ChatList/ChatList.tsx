import React, { useContext, useEffect } from 'react';

import styles from './ChatList.module.scss';
import ChatCard from '../ChatCard';
import { SUPPORT_CHAT_TYPE } from '../constants';
import { EmitEventEnum, SubscribeEventEnum } from '@/app/api/chat/events';
import { SocketContext } from '@/app/wrapper';
import { useChatLogic } from '@/hooks/chat';
import { useAppDispatch } from '@/store/hooks/hooks';
import { setIsDisputeStarted, setMessages } from '@/store/slices/chat/chatSlice';

import type { ChatListProps, ChatType } from '../../types';

const ChatList = ({ chats, activeChatId, onSelect }: ChatListProps) => {
  const socket = useContext(SocketContext);
  const dispatch = useAppDispatch();
  const { startHeartbeat, stopHeartbeat, setActiveChatId } = useChatLogic();

  const sortedChats = [...chats].sort((a, b) => {
    if (a.chatType === SUPPORT_CHAT_TYPE) return -1;
    if (b.chatType === SUPPORT_CHAT_TYPE) return 1;
    const lastA = a.messages?.length ? new Date(a.messages[a.messages.length - 1].createdAt).getTime() : 0;
    const lastB = b.messages?.length ? new Date(b.messages[b.messages.length - 1].createdAt).getTime() : 0;
    return lastB - lastA;
  });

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

        dispatch(
          setMessages({
            chatId: payload.data.chat.id,
            messages: payload.data.messages,
            userId: String(payload.data.chat.owner.id),
            customerId: payload.data.chat.customer.id,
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
      socket.emit(SubscribeEventEnum.GetChats);
    }
  }

  return (
    <div className={styles.chat_list}>
      {sortedChats.map((chat: ChatType) => (
        <ChatCard
          key={chat.id}
          chatId={chat.id}
          chatName={chat.name}
          message={chat.messages[0]}
          unreadCount={chat.unreadCount}
          isActive={chat.id === activeChatId}
          onClick={() => onSelectChat(chat.id)}
          avatar={chat.avatar || ''}
          online={chat.online}
          isSupport={chat.chatType === SUPPORT_CHAT_TYPE}
        />
      ))}
    </div>
  );
};

export default ChatList;
