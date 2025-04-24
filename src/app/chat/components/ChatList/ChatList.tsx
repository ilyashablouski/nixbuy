import styles from './ChatList.module.scss';
import ChatCard from '../ChatCard';

import type { ChatListProps } from '../../types';

const ChatList = ({
    chats,
    activeChatId,
    onSelectChat,
    calculateUnreadCount,
}: ChatListProps) => {
    return (
        <div className={styles.chat_list}>
            {chats.map((chat) => (
                <ChatCard
                    key={chat.id}
                    chatId={chat.id}
                    chatName={chat.name}
                    messages={chat.messages}
                    unreadCount={calculateUnreadCount(chat.messages)}
                    isActive={chat.id === activeChatId}
                    onClick={() => onSelectChat(chat.id)}
                />
            ))}
        </div>
    );
};

export default ChatList;
