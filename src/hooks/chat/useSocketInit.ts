import { useEffect, useRef } from 'react';

import { SubscribeEventEnum, EmitEventEnum } from '@/app/api/chat/events';
import { initializeSocket, getSocket } from '@/app/api/chat/socket';
import { ChatType, Message } from '@/app/chat/types';
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import {
    selectChats,
    setChats,
    updateChatOnline,
} from '@/store/slices/chat/chatListSlice';

interface GetChatsPayload {
    ok: boolean;
    data: {
        id: string;
        chatType: string;
        unreadCount: number;
        customer: {
            id: number;
            name: string;
            avatar: string;
            online: boolean;
        };
        message: Message;
    }[];
    message?: string;
}

interface ChangeOnlinePayload {
    ok: boolean;
    data: {
        id: number;
        online: boolean;
    };
    message?: string;
}

export const useSocketInit = () => {
    const chats = useAppSelector(selectChats);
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
                socket.emit(SubscribeEventEnum.JoinRooms);
                socket.emit(SubscribeEventEnum.GetChats);

                socket.on(
                    SubscribeEventEnum.GetChats,
                    (payload: GetChatsPayload) => {
                        if (!payload?.ok || !payload.data) {
                            console.error(
                                '[ERROR] Ошибка получения чатов:',
                                payload?.message
                            );
                            return;
                        }

                        const chats: ChatType[] = payload.data.map((chat) => ({
                            id: chat.id,
                            chatType: chat.chatType,
                            unreadCount: chat.unreadCount,
                            customerId: chat.customer.id,
                            name: chat.customer.name,
                            avatar: chat.customer.avatar,
                            online: chat.customer.online,
                            messages: chat.message ? [chat.message] : [],
                        }));

                        dispatch(setChats(chats));
                    }
                );

                socket.on(
                    EmitEventEnum.ChangeOnline,
                    (payload: ChangeOnlinePayload) => {
                        if (!payload?.ok || !payload.data) {
                            console.error(
                                '[ERROR] Ошибка изменения статуса онлайн:',
                                payload?.message
                            );
                            return;
                        }

                        const { id, online } = payload.data;
                        const chat = chats.find((c) => c.customerId === id);

                        if (chat) {
                            dispatch(
                                updateChatOnline({
                                    id: chat.id,
                                    online,
                                })
                            );
                        }
                    }
                );
            });

            return () => {
                socket.off('connect');
                socket.off(SubscribeEventEnum.GetChats);
                socket.off(EmitEventEnum.ChangeOnline);
            };
        };

        initialize().catch((error) =>
            console.error('Ошибка инициализации:', error)
        );
    }, []);

    useEffect(() => {
        return () => {
            const socket = getSocket();
            if (socket) {
                socket.off('connect');
                socket.off(SubscribeEventEnum.GetChats);
                socket.off(EmitEventEnum.ChangeOnline);
            }
        };
    }, []);
};
