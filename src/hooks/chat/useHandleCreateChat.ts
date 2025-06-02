import { useCallback, useContext } from 'react';
import { toast } from 'react-toastify';

import { EmitEventEnum } from '@/app/api/chat/events';
import { User } from '@/app/chat/types';
import { SocketContext } from '@/app/wrapper';
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import { addChat, selectChats } from '@/store/slices/chat/chatListSlice';

const useHandleCreateChat = (socketInitialized: boolean, userID: string | null) => {
  const socket = useContext(SocketContext);

  const dispatch = useAppDispatch();
  const chats = useAppSelector(selectChats);

  const handleCreateChat = useCallback(
    (user: User) => {
      if (!socketInitialized || !socket?.connected) {
        toast.error('Соединение не установлено');
        return;
      }

      if (!userID) {
        toast.error('Ошибка авторизации. Пожалуйста, войдите в аккаунт');
        return;
      }

      const chatExists = chats.some((chat) => chat.id === String(user.id));
      if (chatExists) {
        return;
      }

      const newChat = {
        id: String(user.id),
        name: user.name,
        avatar: user.avatar,
        status: 'online',
        messages: [],
      };

      const userIdNumber = Number(userID);
      if (isNaN(userIdNumber)) {
        toast.error('Ошибка обработки идентификатора пользователя');
        return;
      }

      const ownerIdNumber = Number(user.id);
      if (isNaN(ownerIdNumber)) {
        toast.error('Ошибка обработки идентификатора владельца');
        return;
      }

      socket.emit(EmitEventEnum.NewChatConversation, {
        userId: ownerIdNumber,
        ownerId: userIdNumber,
        userName: user.name,
        userAvatar: user.avatar,
      });

      dispatch(addChat(newChat));
    },
    [dispatch, chats, socketInitialized, socket, userID],
  );

  return handleCreateChat;
};

export default useHandleCreateChat;
