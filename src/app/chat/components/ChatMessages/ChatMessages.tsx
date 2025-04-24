import React from 'react';

import styles from './ChatMessages.module.scss';
import ChatHeader from '../ChatHeader/ChatHeader';
import ChatInput from '../InputChat';
import MessagesList from '../MesageList';

import type { ChatMessagesProps } from '../../types';

const ChatMessages = ({ chat }: ChatMessagesProps) => {
    return (
        <div className={styles.chat}>
            <ChatHeader
                chatName={chat.name}
                avatar={chat.avatar}
                status={chat.status}
            />

            <MessagesList messages={chat.messages} />
            <div className={styles.input_area}>
                <ChatInput
                    onSendMessage={(msg) => console.log('Сообщение:', msg)}
                    onSendFile={(file) => console.log('Файл:', file)}
                    onSendVoice={(audio) => console.log('Аудио:', audio)}
                />
            </div>
        </div>
    );
};

export default ChatMessages;