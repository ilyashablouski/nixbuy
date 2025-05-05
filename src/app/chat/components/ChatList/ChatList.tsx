import React from 'react';

import styles from './ChatList.module.scss';
import ChatCard from '../ChatCard';
import { SUPPORT_CHAT_TYPE } from '../constants';

import type { ChatListProps, ChatType } from '../../types';

const ChatList = ({
    chats,
    activeChatId,
    onSelectChat,
    calculateUnreadCount,
}: ChatListProps) => {
    const sortedChats = [...chats].sort((a, b) => {
        if (a.chatType === SUPPORT_CHAT_TYPE) return -1; 

        if (b.chatType === SUPPORT_CHAT_TYPE) return 1; 
        return 0;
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
                    avatar={chat.avatar}
                    online={chat.online}
                    isSupport={chat.chatType === SUPPORT_CHAT_TYPE}
                />
            ))}
        </div>
    );
};

export default ChatList;
