import { useContext, useEffect } from 'react';

import { SubscribeEventEnum, EmitEventEnum } from '@/app/api/chat/events';
import { ChatType, Message, MessageTypeEnum, SystemMessageActionEnum, MessageActionData } from '@/app/chat/types';
import { SocketContext } from '@/app/wrapper';
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import { selectChats, setChats, updateChatOnline, incrementUnreadCount } from '@/store/slices/chat/chatListSlice';
import { addMessage } from '@/store/slices/chat/chatSlice';
import { authedUser } from '@/store/slices/user/userSlice';

interface GetChatsPayload {
  ok: boolean;
  data: {
    id: string;
    chatType: string;
    unreadCount: number;
    otherParticipantId: number;
    otherParticipant: {
      id: number;
      name: string;
      nameShort: string;
      avatar?: string;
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

interface NewMessagePayload {
  ok: boolean;
  data: {
    id: number;
    text: string;
    fileName?: string;
    fileUrl?: string;
    senderId: number | null;
    chatId: string;
    createdAt: string;
    read: boolean;
    isPressed: boolean;
    messageType?: string;
    systemTitle?: string | null;
    systemMessage?: string | null;
    actionType?: string | null;
    buttonText?: string | null;
    actionData?: MessageActionData | null;
    to?: number | null;
  };
  message?: string;
}

interface SystemMessagePayload {
  ok: boolean;
  data: {
    message: NewMessagePayload['data'];
    chat: {
      id: string;
      ownerId?: number;
      customerId?: number;
      productId?: number;
    };
    newChat: boolean;
    isSystem: boolean;
  };
  message?: string;
}

const useChatSocketHandlers = () => {
  const socket = useContext(SocketContext);
  const dispatch = useAppDispatch();
  const user = useAppSelector(authedUser);
  const currentUserId = user?.id;

  useEffect(() => {
    if (!socket || !currentUserId) {
      console.log('[SOCKET-HANDLERS] ⚠️ Socket or user not available');
      return;
    }

    console.log('[SOCKET-HANDLERS] 🔌 Initializing chat socket handlers');

    const handleConnect = () => {
      console.log('[SOCKET-HANDLERS] ✅ Socket connected, requesting chats');
      socket.emit(SubscribeEventEnum.GetChats);
    };

    const handleGetChats = (payload: GetChatsPayload) => {
      console.log('[SOCKET-HANDLERS] 📥 GetChats received:', payload);
      
      if (!payload?.ok || !payload.data) {
        console.error('[SOCKET-HANDLERS] ❌ Error getting chats:', payload?.message);
        return;
      }

      const chats: ChatType[] = payload.data.map((chat) => ({
        id: chat.id,
        chatType: chat.chatType,
        unreadCount: chat.unreadCount,
        otherParticipantId: chat.otherParticipantId,
        otherParticipant: chat.otherParticipant,
        name: chat.otherParticipant?.name || '',
        avatar: chat.otherParticipant?.avatar || '',
        online: chat.otherParticipant?.online || false,
        messages: chat.message ? [chat.message] : [],
      }));

      console.log('[SOCKET-HANDLERS] 📝 Setting chats in store:', chats);
      dispatch(setChats(chats));
    };

    const handleChangeOnline = (payload: ChangeOnlinePayload) => {
      console.log('[SOCKET-HANDLERS] 🔄 ChangeOnline received:', payload);
      
      if (!payload?.ok || !payload.data) {
        console.error('[SOCKET-HANDLERS] ❌ Error changing online status:', payload?.message);
        return;
      }

      const { id, online } = payload.data;
      console.log('[SOCKET-HANDLERS] 🔍 Updating online status for user:', id, 'online:', online);
      
      // Получаем актуальные чаты из store на момент вызова
      dispatch((dispatch, getState) => {
        const currentChats = selectChats(getState());
        const chat = currentChats.find((c) => c.otherParticipantId === id);
        
        if (chat) {
          console.log('[SOCKET-HANDLERS] ✅ Updating chat online status:', chat.id);
          dispatch(updateChatOnline({
            id: chat.id,
            online,
          }));
        } else {
          console.log('[SOCKET-HANDLERS] ❌ Chat not found for user:', id);
        }
      });
    };

    const handleNewMessage = (payload: NewMessagePayload) => {
      // Логируем только системные сообщения чтобы не засорять консоль
      if (payload?.data?.messageType === 'system') {
        console.log('[SOCKET-HANDLERS] 🔧 SYSTEM Message received:', payload);
        console.log('[SOCKET-HANDLERS] 🔧 System message data:', {
          senderId: payload.data.senderId,
          to: payload.data.to,
          currentUserId: currentUserId,
          messageType: payload.data.messageType,
          text: payload.data.text?.substring(0, 50) + '...'
        });
      }
      
      if (!payload?.ok || !payload.data) {
        console.error('[SOCKET-HANDLERS] ❌ Error receiving new message:', payload?.message);
        return;
      }

      const messageData = payload.data;
      
      // Transform backend message format to frontend format
      const message: Message = {
        id: String(messageData.id),
        text: messageData.text,
        fileName: messageData.fileName,
        fileUrl: messageData.fileUrl,
        senderId: messageData.senderId === null ? null : String(messageData.senderId),
        chatId: messageData.chatId,
        createdAt: messageData.createdAt,
        read: messageData.read,
        isPressed: messageData.isPressed,
        // Добавляем поля для системных сообщений
        messageType: (messageData.messageType as MessageTypeEnum) || MessageTypeEnum.USER,
        systemTitle: messageData.systemTitle || null,
        systemMessage: messageData.systemMessage || null,
        actionType: (messageData.actionType as SystemMessageActionEnum) || null,
        buttonText: messageData.buttonText || null,
        actionData: messageData.actionData || null,
        to: messageData.to || null,
      };

      console.log('[SOCKET-HANDLERS] 📝 Adding message to store:', {
        messageId: message.id,
        chatId: message.chatId,
        senderId: message.senderId,
        currentUserId: currentUserId,
        messageType: message.messageType,
        text: message.text?.substring(0, 30) + '...'
      });
      
      // Add message to chat
      dispatch(addMessage({
        message,
        userId: String(currentUserId),
        customerId: messageData.senderId || 0,
      }));

      console.log('[SOCKET-HANDLERS] ✅ Message added to store successfully');

      // Increment unread count for:
      // 1. Messages from other users (senderId !== currentUserId)
      // 2. System messages addressed to current user (senderId === null && to === currentUserId)
      const shouldIncrementUnread = 
        (messageData.senderId !== null && messageData.senderId !== currentUserId) ||
        (messageData.senderId === null && messageData.to === currentUserId);

      if (shouldIncrementUnread) {
        console.log('[SOCKET-HANDLERS] 🔢 Updating unread count for chat:', messageData.chatId);
        dispatch(incrementUnreadCount({
          chatId: messageData.chatId,
          senderId: messageData.senderId ? String(messageData.senderId) : null,
          currentUserId: String(currentUserId),
        }));
      }

      // Не обновляем chat list автоматически, чтобы не затирать локальные изменения
      console.log('[SOCKET-HANDLERS] ✅ Message processing completed without refreshing chat list');
    };

    const handleSystemMessage = (payload: SystemMessagePayload) => {
      console.log('[SOCKET-HANDLERS] 🔧 SYSTEM Message received via message:create:', payload);
      console.log('[SOCKET-HANDLERS] 🔧 System message details:', {
        messageId: payload?.data?.message?.id,
        chatId: payload?.data?.message?.chatId || payload?.data?.chat?.id,
        hasButton: !!(payload?.data?.message?.actionType),
        actionType: payload?.data?.message?.actionType,
        text: (payload?.data?.message?.text || '')?.substring(0, 50) + '...'
      });
      
      // Проверяем структуру данных
      if (payload?.data?.message) {
        console.log('[SOCKET-HANDLERS] 🔧 System message has nested message structure');
        // Если сообщение вложено в data.message (как в системных сообщениях)
        const transformedPayload = {
          ok: payload.ok,
          data: payload.data.message,
          message: payload.message
        };
        handleNewMessage(transformedPayload);
      } else {
        console.log('[SOCKET-HANDLERS] 🔧 System message has direct structure');
        // Для совместимости с типами, преобразуем payload
        const transformedPayload: NewMessagePayload = {
          ok: payload.ok,
          data: payload.data as any, // временно используем any
          message: payload.message
        };
        handleNewMessage(transformedPayload);
      }
    };

    // Set up socket event listeners
    socket.on('connect', handleConnect);
    socket.on(SubscribeEventEnum.GetChats, handleGetChats);
    socket.on(EmitEventEnum.ChangeOnline, handleChangeOnline);
    socket.on(EmitEventEnum.NewMessage, handleNewMessage);
    socket.on('message:create', handleSystemMessage); // Для системных сообщений

    // If already connected, request chats immediately
    if (socket.connected) {
      console.log('[SOCKET-HANDLERS] 🔄 Already connected, requesting chats');
      socket.emit(SubscribeEventEnum.GetChats);
    }

    // Cleanup function
    return () => {
      console.log('[SOCKET-HANDLERS] 🧹 Cleaning up socket handlers');
      socket.off('connect', handleConnect);
      socket.off(SubscribeEventEnum.GetChats, handleGetChats);
      socket.off(EmitEventEnum.ChangeOnline, handleChangeOnline);
      socket.off(EmitEventEnum.NewMessage, handleNewMessage);
      socket.off('message:create', handleSystemMessage); // Очистка для системных сообщений
    };
  }, [socket, currentUserId, dispatch]);
};

export default useChatSocketHandlers;