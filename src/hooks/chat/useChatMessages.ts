import { useEffect, useRef } from 'react';

import { SubscribeEventEnum } from '@/app/api/chat/events';
import { initializeSocket, getSocket } from '@/app/api/chat/socket';
import { Message } from '@/app/chat/types';
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import { setMessages, selectMessagesByChatId } from '@/store/slices/chat/chatSlice';

interface GetMessagesPayload {
    ok: boolean;
    data: {
        messages: Message[];
        lastId?: number | null;
        chatId?: string;
    };
    message?: string;
}

export const useSocketMessages = () => {
    const dispatch = useAppDispatch();
    const socketInitialized = useRef(false);
    const chatIdRef = useRef<string | null>(null);
    const currentMessagesRef = useRef<Message[]>([]);
    const currentMessages = useAppSelector((state) =>
        chatIdRef.current ? selectMessagesByChatId(chatIdRef.current)(state) : []
    );
    useEffect(() => {
        currentMessagesRef.current = currentMessages;
    }, [currentMessages]);

    useEffect(() => {
        if (socketInitialized.current) return;

        const initialize = async () => {
            await initializeSocket();
            const socket = getSocket();

            if (!socket) {
                return;
            }

            socketInitialized.current = true;

            const originalEmit = socket.emit.bind(socket);
            socket.emit = (event: string, data: any) => {
                if (event === SubscribeEventEnum.GetMessages && data?.chatId) {
                    chatIdRef.current = data.chatId;                
                }
                return originalEmit(event, data);
            };

            socket.on(SubscribeEventEnum.GetMessages, (payload: GetMessagesPayload) => {
                if (!payload?.ok || !payload.data) {
                    return;
                }

                const { messages: serverMessages } = payload.data;
                const chatId = payload.data.chatId || chatIdRef.current;
                
                if (!chatId) {
                    return;
                }

                const userId = serverMessages[0]?.senderId ? String(serverMessages[0].senderId) : '';
                const customerId = serverMessages[0]?.customerId || 0;
                
                dispatch(
                    setMessages({
                        chatId,
                        messages: serverMessages,
                        userId,
                        customerId,
                    })
                );
            });

            return () => {
                socket.off(SubscribeEventEnum.GetMessages);
            };
        };

        initialize().catch((error) =>
            console.error('Ошибка инициализации сообщений:', error)
        );
    }, [dispatch]);

    useEffect(() => {
        return () => {
            const socket = getSocket();
            if (socket) {
                socket.off('connect');
                socket.off('disconnect');
                socket.off(SubscribeEventEnum.GetMessages);
            }
        };
    }, []);
};