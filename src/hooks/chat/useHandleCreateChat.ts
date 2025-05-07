import { useCallback } from 'react';
import { toast } from 'react-toastify';

import { EmitEventEnum } from '@/app/api/chat/events';
import { getSocket } from '@/app/api/chat/socket';
import { User } from '@/app/chat/types';
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import { addChat, selectChats } from '@/store/slices/chat/chatListSlice';

export const useHandleCreateChat = (socketInitialized: boolean, userID: string | null) => {
    const socket = getSocket();
    const dispatch = useAppDispatch();
    const chats = useAppSelector(selectChats);

    const handleCreateChat = useCallback((user: User) => {
        if (!socketInitialized || !socket?.connected) {
            console.error('Socket не инициализирован или не подключён:', { socketInitialized, connected: socket?.connected });
            toast.error('Соединение не установлено');
            return;
        }

        if (!userID) {
            console.error('userID не доступен, невозможно создать чат. Текущее значение:', userID);
            toast.error('Ошибка авторизации. Пожалуйста, войдите в аккаунт');
            return;
        }

        const chatExists = chats.some((chat) => chat.id === String(user.id));
        if (chatExists) {
            console.log('Чат уже существует:', user.id);
            return;
        }

        const newChat = {
            id: String(user.id), // ID чата = ID владельца товара
            name: user.name,    // Имя владельца товара
            avatar: user.avatar, // Аватар владельца товара
            status: 'online',
            messages: [],
        };

        const userIdNumber = Number(userID);
        if (isNaN(userIdNumber)) {
            console.error('Невозможно преобразовать userID в число:', userID);
            toast.error('Ошибка обработки идентификатора пользователя');
            return;
        }

        const ownerIdNumber = Number(user.id);
        if (isNaN(ownerIdNumber)) {
            console.error('Невозможно преобразовать ownerId в число:', user.id);
            toast.error('Ошибка обработки идентификатора владельца');
            return;
        }

        console.log('Отправка NewChatConversation:', { 
            userId: ownerIdNumber, 
            ownerId: userIdNumber, 
            userName: user.name, 
            userAvatar: user.avatar 
        });
        socket.emit(EmitEventEnum.NewChatConversation, {
            userId: ownerIdNumber,    // ID текущего пользователя
            ownerId: userIdNumber,  // ID владельца товара
            userName: user.name,     // Имя владельца товара
            userAvatar: user.avatar, 
        });

        dispatch(addChat(newChat));
        console.log('Чат временно добавлен с id:', newChat.id);
    }, [socketInitialized, socket?.connected, userID, chats]);

    return handleCreateChat;
};