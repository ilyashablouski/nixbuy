import React from 'react';

import styles from './ChatList.module.scss';
import ChatCard from '../ChatCard';
import { SUPPORT_CHAT_TYPE } from '../constants';

import type { ChatListProps, ChatType } from '../../types';

const ChatList = ({ chats, activeChatId, onSelectChat, calculateUnreadCount }: ChatListProps) => {
  const sortedChats = [...chats].sort((a, b) => {
    if (a.chatType === SUPPORT_CHAT_TYPE) return -1;
    if (b.chatType === SUPPORT_CHAT_TYPE) return 1;
    const lastA = a.messages?.length ? new Date(a.messages[a.messages.length - 1].createdAt).getTime() : 0;
    const lastB = b.messages?.length ? new Date(b.messages[b.messages.length - 1].createdAt).getTime() : 0;
    return lastB - lastA;
  });

  return (
    <div className={styles.chat_list}>
      {sortedChats.map((chat: ChatType) => (
        <ChatCard
          key={chat.id}
          chatId={chat.id}
          chatName={chat.name}
          messages={chat.messages}
          unreadCount={calculateUnreadCount(chat.messages)}
          isActive={chat.id === activeChatId}
          onClick={() => onSelectChat(chat.id)}
          avatar={chat.avatar ?? undefined}
          online={chat.online}
          isSupport={chat.chatType === SUPPORT_CHAT_TYPE}
        />
      ))}
    </div>
  );
};

export default ChatList;
