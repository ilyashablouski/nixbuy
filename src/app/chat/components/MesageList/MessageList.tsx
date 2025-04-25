'use client';
import { useEffect, useRef } from 'react';

import styles from './MesageList.module.scss';
import { SubscribeEventEnum } from '@/app/api/chat/enums';
import { socket } from '@/app/api/chat/socket';
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import { addMessage } from '@/store/slices/chat/chatSlice';
import { selectUser } from '@/store/slices/user/userSlice';

import type { MessagesListProps } from '../../types';

const MessagesList = ({ chatId, messages }: MessagesListProps) => {
    const dispatch = useAppDispatch();
    const user = useAppSelector(selectUser);
    const messagesEndRef = useRef<HTMLDivElement | null>(null);
    const messagesContainerRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        const handleMessage = (message: any) => {
            console.log('Получено сообщение через сокет:', message);

            if (message.chatId === chatId) {
                dispatch(addMessage(message));
            }
        };

        socket.on(SubscribeEventEnum.CreateMessage, handleMessage);

        return () => {
            socket.off(SubscribeEventEnum.CreateMessage, handleMessage);
        };
    }, [dispatch, chatId]);

    useEffect(() => {
        // Прокручиваем контейнер к последнему сообщению
        if (messagesContainerRef.current) {
            messagesContainerRef.current.scrollTop =
                messagesContainerRef.current.scrollHeight;
        }
    }, [messages]);

    return (
        <div className={styles.messages} ref={messagesContainerRef}>
            {messages.map((msg) => {
                const isOwnMessage = msg.senderId === String(user?.id);

                return (
                    <div
                        key={msg.id}
                        className={`${styles.message} ${
                            isOwnMessage
                                ? styles.my_message
                                : styles.other_message
                        }`}
                    >
                        <div>{msg.text}</div>
                    </div>
                );
            })}
            <div ref={messagesEndRef} />
        </div>
    );
};

export default MessagesList;
