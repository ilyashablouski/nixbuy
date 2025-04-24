'use client';
import styles from './Chat.module.scss';
import {
    ChatList,
    ChatMessages,
    EmptyChatsMessage,
    NotSelectedChat,
    SearchInput,
} from './components';
import { CustomTitle } from '@/components/CustomTitle';
import { useChatLogic } from '@/hooks/chat/useChatLogic';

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

    return (
        <div className={styles.main}>
            <CustomTitle className={styles.title} as="h2">
                Чаты
            </CustomTitle>

            {noChatsAtAll ? (
                <EmptyChatsMessage />
            ) : (
                <div className={styles.chat_container}>
                    <div className={styles.chat_sidebar}>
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

                    <div className={styles.chat_main}>
                        {activeChat ? (
                            <ChatMessages chat={activeChat} />
                        ) : (
                            <NotSelectedChat />
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
