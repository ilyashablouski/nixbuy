import { useEffect, useRef } from 'react';

import { SubscribeEventEnum } from '@/app/api/chat/events';
import { initializeSocket, getSocket } from '@/app/api/chat/socket';
import { Message } from '@/app/chat/types';
import { useAppDispatch } from '@/store/hooks/hooks';
import { addMessage, setMessages } from '@/store/slices/chat/chatSlice';

interface GetMessagesPayload {
    ok: boolean;
    data: {
        chatId: string;
        messages: Message[];
    };
    message?: string;
}

interface CreateMessagePayload {
    ok: boolean;
    data: {
        message: Message;
    };
    message?: string;
}

export const useSocketMessages = () => {
    const dispatch = useAppDispatch();
    const socketInitialized = useRef(false);

    useEffect(() => {
        if (socketInitialized.current) return;

        const initialize = async () => {
            await initializeSocket();
            const socket = getSocket();

            if (!socket) {
                console.error('[ERROR] Socket не инициализирован');
                return;
            }

            socketInitialized.current = true;

            socket.on('connect', () => {
                console.log('WebSocket подключён в useSocketMessages:', socket.id);

                // Подписываемся на получение сообщений
                socket.on(SubscribeEventEnum.GetMessages, (payload: GetMessagesPayload) => {
                    console.log('Получено событие GetMessages:', payload);
                    if (!payload?.ok || !payload.data) {
                        console.error('[ERROR] Ошибка получения сообщений:', payload?.message);
                        return;
                    }

                    const { chatId, messages } = payload.data;
                    console.log('Получены сообщения для chatId:', chatId, messages);
                    dispatch(
                        setMessages({
                            chatId,
                            messages,
                            userId: String(messages[0]?.senderId || ''),
                            customerId: messages[0]?.customerId || 0,
                        })
                    );
                });

                // Обработка новых сообщений
                socket.on(SubscribeEventEnum.CreateMessage, (payload: CreateMessagePayload) => {
                    console.log('Получено событие CreateMessage:', payload);
                    if (!payload?.ok || !payload.data) {
                        console.error('[ERROR] Ошибка получения нового сообщения:', payload?.message);
                        return;
                    }

                    const message = payload.data.message;
                    console.log('Получено новое сообщение для chatId:', message.chatId, message);
                    dispatch(
                        addMessage({
                            message,
                            userId: String(message.senderId),
                            customerId: message.customerId || 0,
                        })
                    );
                });
            });

            socket.on('disconnect', () => {
                console.log('WebSocket отключён в useSocketMessages');
            });

            return () => {
                socket.off('connect');
                socket.off('disconnect');
                socket.off(SubscribeEventEnum.GetMessages);
                socket.off(SubscribeEventEnum.CreateMessage);
            };
        };

        initialize().catch((error) =>
            console.error('Ошибка инициализации сообщений:', error)
        );
    }, []);

    useEffect(() => {
        return () => {
            const socket = getSocket();
            if (socket) {
                socket.off('connect');
                socket.off('disconnect');
                socket.off(SubscribeEventEnum.GetMessages);
                socket.off(SubscribeEventEnum.CreateMessage);
            }
        };
    }, []);
};