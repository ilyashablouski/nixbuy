import { EmitEventEnum } from '@/app/api/chat/events';
import { getSocket } from '@/app/api/chat/socket';
import { User } from '@/app/chat/types';
import { getCurrentUserId } from '@/app/chat/utils/getCurrentUserId';
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import { addChat, selectChats } from '@/store/slices/chat/chatListSlice';

export const useHandleCreateChat = (socketInitialized: boolean) => {
    const socket = getSocket();
    const dispatch = useAppDispatch();
    const chats = useAppSelector(selectChats);
    const userID = getCurrentUserId();

    return (user: User) => {
        if (!socketInitialized || !socket?.connected) return;
        const chatExists = chats.some((chat) => chat.id === String(user.id));
        if (chatExists) return;

        const newChat = {
            id: String(user.id),
            name: user.name,
            avatar: user.avatar,
            status: 'online',
            messages: [],
        };

        socket.emit(EmitEventEnum.NewChatConversation, {
            userId: userID,
            userName: user.name,
            userAvatar: user.avatar,
        });

        dispatch(addChat(newChat));
    };
};
