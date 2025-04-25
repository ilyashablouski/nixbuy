import { chatcards, supportChat } from '../mock';
import styles from './ChatList.module.scss';
import ChatCard from '../ChatCard';

import type { ChatListProps } from '../../types';

const ChatList = ({
    activeChatId,
    onSelectChat,
    calculateUnreadCount,
}: ChatListProps) => {
    return (
        <div className={styles.chat_list}>
            <ChatCard
                chatId={supportChat.id}
                chatName={supportChat.name}
                messages={supportChat.messages}
                isActive={supportChat.id === activeChatId}
                onClick={() => onSelectChat(supportChat.id)}
                isSupport={true}
            />

            {chatcards.map((chat) => (
                <ChatCard
                    key={chat.id}
                    chatId={chat.id}
                    chatName={chat.name}
                    messages={chat.messages}
                    unreadCount={calculateUnreadCount(chat.messages)}
                    isActive={chat.id === activeChatId}
                    onClick={() => onSelectChat(chat.id)}
                    avatar={chatcards[0].avatar}
                />
            ))}
        </div>
    );
};

export default ChatList;
