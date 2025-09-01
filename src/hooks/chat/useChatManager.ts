import { useEffect, useCallback, useContext } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import { SocketContext } from '@/app/wrapper';
import { chatWebSocketService } from '@/services/chat/WebSocketService';
import {
  setConnectionStatus,
  setLoading,
  setChats,
  addChat,
  setChatMessages,
  addMessage,
  setUserStatus,
  selectAllChats,
  selectIsConnected,
  selectCurrentChatId,
  selectTotalUnreadCount,
} from '@/store/slices/chat/newChatSlice';
import { selectIsUserAuth } from '@/store/slices/auth/isUserAuthSlice';

/**
 * Главный хук для управления чатами
 * Обеспечивает:
 * - Инициализацию WebSocket соединения
 * - Синхронизацию состояния чатов
 * - Автоматическое переподключение
 * - Управление жизненным циклом
 */
export const useChatManager = () => {
  const dispatch = useAppDispatch();
  const socket = useContext(SocketContext);
  const isAuth = useAppSelector(selectIsUserAuth);
  
  // Селекторы состояния
  const chats = useAppSelector(selectAllChats);
  const isConnected = useAppSelector(selectIsConnected);
  const currentChatId = useAppSelector(selectCurrentChatId);
  const totalUnreadCount = useAppSelector(selectTotalUnreadCount);

  /**
   * Инициализация WebSocket сервиса
   */
  const initializeWebSocketService = useCallback(async () => {
    if (!socket || !isAuth) return;

    try {
      await chatWebSocketService.initialize(socket);
      console.log('[ChatManager] WebSocket service initialized');
    } catch (error) {
      console.error('[ChatManager] Failed to initialize WebSocket service:', error);
    }
  }, [socket, isAuth]);

  /**
   * Настройка слушателей событий для нового WebSocket сервиса
   */
  const setupEventListeners = useCallback(() => {
    if (!socket) return;

    // Слушаем события от существующего сокета и дублируем их в новую систему
    socket.on('chats:getOrCreateWithUser', (payload: any) => {
      if (payload.ok && payload.data) {
        console.log('[ChatManager] Got chat with user:', payload.data);
        const chatData = payload.data.chat;
        const messages = payload.data.messages || [];
        
        // Трансформируем чат для новой архитектуры
        const transformedChat = {
          id: chatData.id,
          chatType: chatData.chatType,
          createdAt: chatData.createdAt,
          updatedAt: chatData.updatedAt,
          unreadCount: 0, // TODO: получать с бекенда
          participants: chatData.otherParticipant ? [{
            userId: chatData.otherParticipantId,
            user: chatData.otherParticipant
          }] : []
        };
        
        // Добавляем чат в новую систему
        dispatch(addChat(transformedChat));
        
        // Трансформируем сообщения для новой архитектуры
        const transformedMessages = messages.map((msg: any) => ({
          id: String(msg.id),
          chatId: msg.chatId,
          senderId: String(msg.senderId),
          text: msg.text,
          messageType: msg.messageType || 'user',
          createdAt: msg.createdAt,
          read: msg.read || false,
          sender: {
            id: msg.senderId,
            name: 'User', // TODO: получать имена пользователей
            avatar: undefined
          }
        }));
        
        // Добавляем сообщения
        if (transformedMessages.length > 0) {
          dispatch(setChatMessages({ chatId: chatData.id, messages: transformedMessages }));
        }
      }
    });

    // События соединения
    socket.on('connect', () => {
      console.log('[ChatManager] Connected to chat service');
      dispatch(setConnectionStatus(true));
    });

    socket.on('disconnect', () => {
      console.log('[ChatManager] Disconnected from chat service');
      dispatch(setConnectionStatus(false));
    });

    // НЕ слушаем события сообщений здесь - они обрабатываются в ChatMessagesForAnnouncements

    // События сообщений
    socket.on('messages:list', (payload: any) => {
      if (payload.ok && payload.data?.messages) {
        console.log('[ChatManager] Received messages for chat:', payload.chatId, payload.data.messages.length);
        dispatch(setChatMessages({ 
          chatId: payload.chatId, 
          messages: payload.data.messages 
        }));
      }
    });

    // События статусов пользователей
    socket.on('user:changeOnline', (payload: any) => {
      if (payload.ok && payload.data) {
        console.log('[ChatManager] User status changed:', payload.data);
        dispatch(setUserStatus({
          id: payload.data.id,
          online: payload.data.online
        }));
      }
    });

  }, [dispatch, socket]);

  /**
   * Очистка слушателей событий
   */
  const cleanupEventListeners = useCallback(() => {
    if (socket) {
      socket.off('chats:getOrCreateWithUser');
      socket.off('connect');
      socket.off('disconnect');
      // socket.off('message:new'); // убрали слушатель
      // socket.off('message:create'); // убрали слушатель
      socket.off('messages:list');
      socket.off('user:changeOnline');
    }
  }, [socket]);

  // Инициализация при монтировании
  useEffect(() => {
    if (isAuth && socket) {
      setupEventListeners();
      
      // Устанавливаем соединение как активное если сокет уже подключен
      if (socket.connected) {
        dispatch(setConnectionStatus(true));
      }
    }

    return () => {
      cleanupEventListeners();
    };
  }, [isAuth, socket, setupEventListeners, cleanupEventListeners, dispatch]);

  // API методы для компонентов
  const api = {
    // Получить чаты
    loadChats: useCallback(() => {
      dispatch(setLoading(true));
      chatWebSocketService.getChats();
    }, [dispatch]),

    // Получить или создать чат с пользователем
    getOrCreateChatWithUser: useCallback((userId: number) => {
      dispatch(setLoading(true));
      if (socket) {
        socket.emit('chats:getOrCreateWithUser', { userId });
      }
    }, [dispatch, socket]),

    // Получить сообщения чата
    loadChatMessages: useCallback((chatId: string, lastId?: number) => {
      if (socket) {
        socket.emit('messages:get', { chatId, lastId });
      }
    }, [socket]),

    // Отправить сообщение
    sendMessage: useCallback((chatId: string, text: string, to?: number) => {
      if (socket) {
        socket.emit('message:create', {
          chatId,
          text,
          to,
          messageType: 'user'
        });
      }
    }, [socket]),

    // Активировать чат
    activateChat: useCallback((chatId: string) => {
      if (socket) {
        socket.emit('chat:activate', { chatId });
      }
    }, [socket]),

    // Деактивировать чат
    deactivateChat: useCallback((chatId: string) => {
      if (socket) {
        socket.emit('chat:deactivate', { chatId });
      }
    }, [socket]),

    // Пометить сообщения как прочитанные
    markMessagesAsRead: useCallback((chatId: string, messageIds: string[]) => {
      if (socket) {
        socket.emit('messages:markRead', { chatId, messageIds });
      }
    }, [socket]),
  };

  return {
    // Состояние
    chats,
    isConnected,
    currentChatId,
    totalUnreadCount,
    
    // API
    ...api,
  };
};