'use client';
import React from 'react';
import { toast } from 'react-toastify';

import styles from './ChatMessages.module.scss';
import ChatHeader from '../ChatHeader/ChatHeader';
import ChatInput from '../InputChat';
import MessagesList from '../MesageList';
import { EmitEventEnum } from '@/app/api/chat/enums';
import { socket } from '@/app/api/chat/socket';
import { useAppSelector } from '@/store/hooks/hooks';
import { selectMessagesByChatId } from '@/store/slices/chat/chatSlice';
import { selectUser } from '@/store/slices/user/userSlice';

import type { ChatMessagesProps } from '../../types';

const ChatMessages = ({ chat }: ChatMessagesProps) => {
    const user = useAppSelector(selectUser);
    const messages = useAppSelector(selectMessagesByChatId(chat.id));

    const handleSendMessage = (msg: string) => {
        if (!user?.id) {
            toast.error('Вы не авторизованы');
            return;
        }
        socket.emit(EmitEventEnum.NewMessage, {
            chatId: chat.id,
            senderId: user.id,
            text: msg,
        });

        console.log('Отправлено сообщение:', {
            chatId: chat.id,
            senderId: user.id,
            text: msg,
        });
    };

    const handleSendFile = (file: File) => {
        console.log('Файл:', file);
        // socket.emit для отправки файла
    };

    const handleSendVoice = (audio: Blob) => {
        console.log('Аудио:', audio);
        // socket.emit для отправки аудио
    };

    return (
        <div className={styles.chat}>
            <ChatHeader
                chatName={chat.name}
                avatar={chat.avatar}
                status={chat.status}
            />

            <MessagesList chatId={chat.id} messages={messages} />

            <div className={styles.input_area}>
                <ChatInput
                    onSendMessage={handleSendMessage}
                    onSendFile={handleSendFile}
                    onSendVoice={handleSendVoice}
                    chatId={chat.id}
                    senderId={user?.id?.toString() || ''}
                />
            </div>
        </div>
    );
};

export default ChatMessages;
