'use client';
import styles from './Chat.module.scss';
import {
    ChatList,
    ChatMessages,
    EmptyChatsMessage,
    NotSelectedChat,
    SearchInput,
} from './components';
import { useChatLogic } from '@/hooks/chat/useChatLogic';
import { useSocketInit } from '@/hooks/chat/useSocketInit';

export default function Chat() {
    const {
        inputValue,
        setInputValue,
        activeChatId,
        setActiveChatId,
        filteredChats,
        activeChat,
        noChatsAtAll,
        noSearchResults,
        calculateUnreadCount,
    } = useChatLogic();

    useSocketInit();
    
    const handleBackToChats = () => {
        setActiveChatId(null);
    };

    return (
        <div className={styles.main}>
            <h2 className={styles.title}>
                Чаты
            </h2>
            {noChatsAtAll ? (
                <EmptyChatsMessage />
            ) : (
                <div className={styles.chat_container}>
                    <div
                        className={`${styles.chat_sidebar} ${
                            activeChatId ? styles.chat_sidebar__hidden : ''
                        }`}
                    >
                        <SearchInput
                            value={inputValue}
                            placeholder="Поиск"
                            onChange={(e) => setInputValue(e.target.value)}
                        />
                        {noSearchResults ? (
                            <div className={styles.no_results}>
                                Чатов не найдено
                            </div>
                        ) : (
                            <ChatList
                                chats={filteredChats}
                                activeChatId={activeChatId}
                                onSelectChat={setActiveChatId}
                                calculateUnreadCount={calculateUnreadCount}
                            />
                        )}
                    </div>

                    <div
                        className={`${styles.chat_main} ${
                            activeChatId ? styles.chat_main__active : ''
                        }`}
                    >
                        {activeChat ? (
                            <ChatMessages
                                chat={activeChat}
                                onBack={handleBackToChats}
                            />
                        ) : (
                            <NotSelectedChat />
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
