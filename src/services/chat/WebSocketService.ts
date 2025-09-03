import { EventEmitter } from 'events';
import { Socket } from 'socket.io-client';

// Типы событий
export interface ChatMessage {
  id: string;
  chatId: string;
  senderId: string | null;
  text: string;
  messageType: 'user' | 'system' | 'file';
  createdAt: string;
  sender: {
    id: number | null;
    name: string;
    avatar?: string;
  };
}

export interface Chat {
  id: string;
  participants: Array<{
    userId: number;
    user: {
      id: number;
      name: string;
      avatar?: string;
      online: boolean;
    };
  }>;
  lastMessage?: ChatMessage;
  unreadCount: number;
  updatedAt: string;
}

export interface UserStatus {
  id: number;
  online: boolean;
}

// События, которые может генерировать WebSocketService
export interface WebSocketEvents {
  'chat:list': (chats: Chat[]) => void;
  'chat:messages': (data: { chatId: string; messages: ChatMessage[] }) => void;
  'message:new': (message: ChatMessage) => void;
  'user:status': (status: UserStatus) => void;
  'chat:created': (chat: Chat) => void;
  'connected': () => void;
  'disconnected': () => void;
  'error': (error: string) => void;
}

/**
 * Сервис для работы с WebSocket соединением чата
 * Обеспечивает типизированное API и автоматическое переподключение
 */
export class WebSocketService extends EventEmitter {
  private socket: Socket | null = null;
  private isInitialized = false;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;

  constructor() {
    super();
    // Увеличиваем лимит слушателей для большого количества чатов
    this.setMaxListeners(100);
  }

  /**
   * Инициализация WebSocket соединения
   */
  async initialize(socket: Socket): Promise<void> {
    if (this.isInitialized) {
      return;
    }

    this.socket = socket;
    this.isInitialized = true;

    this.setupSocketListeners();
    
    console.log('[ChatWebSocket] Service initialized');
  }

  /**
   * Настройка обработчиков событий сокета
   */
  private setupSocketListeners(): void {
    if (!this.socket) return;

    // Основные события соединения
    this.socket.on('connect', () => {
      console.log('[ChatWebSocket] Connected');
      this.reconnectAttempts = 0;
      this.emit('connected');
    });

    this.socket.on('disconnect', (reason) => {
      console.log('[ChatWebSocket] Disconnected:', reason);
      this.emit('disconnected');
      this.handleReconnect();
    });

    this.socket.on('connect_error', (error) => {
      console.error('[ChatWebSocket] Connection error:', error);
      this.emit('error', error.message);
    });

    // События чатов
    this.socket.on('chats:list', (data) => {
      if (data.ok && data.data) {
        this.emit('chat:list', data.data);
      }
    });

    this.socket.on('chats:getOrCreateWithUser', (data) => {
      if (data.ok && data.data) {
        const { chat, messages } = data.data;
        this.emit('chat:created', chat);
        if (messages?.length > 0) {
          this.emit('chat:messages', { chatId: chat.id, messages });
        }
      }
    });

    // События сообщений
    this.socket.on('messages:list', (data) => {
      if (data.ok && data.data) {
        this.emit('chat:messages', {
          chatId: data.chatId,
          messages: data.data.messages || []
        });
      }
    });

    this.socket.on('message:new', (data) => {
      if (data.ok && data.data?.message) {
        this.emit('message:new', data.data.message);
      }
    });

    // События статусов пользователей
    this.socket.on('user:changeOnline', (data) => {
      if (data.ok && data.data) {
        this.emit('user:status', {
          id: data.data.id,
          online: data.data.online
        });
      }
    });
  }

  /**
   * Логика переподключения
   */
  private handleReconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('[ChatWebSocket] Max reconnection attempts reached');
      return;
    }

    this.reconnectAttempts++;
    const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);
    
    console.log(`[ChatWebSocket] Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts})`);
    
    setTimeout(() => {
      this.socket?.connect();
    }, delay);
  }

  // API методы для отправки команд

  /**
   * Получить список чатов пользователя
   */
  getChats(): void {
    this.socket?.emit('chats:get');
  }

  /**
   * Получить или создать чат с пользователем
   */
  getOrCreateChatWithUser(userId: number): void {
    this.socket?.emit('chats:getOrCreateWithUser', { userId });
  }

  /**
   * Получить сообщения чата
   */
  getChatMessages(chatId: string, lastId?: number): void {
    this.socket?.emit('messages:get', { chatId, lastId });
  }

  /**
   * Отправить сообщение
   */
  sendMessage(chatId: string, text: string, to?: number): void {
    this.socket?.emit('message:create', {
      chatId,
      text,
      to,
      messageType: 'user'
    });
  }

  /**
   * Пометить сообщения как прочитанные
   */
  markMessagesAsRead(chatId: string, messageIds: string[]): void {
    this.socket?.emit('messages:markRead', { chatId, messageIds });
  }

  /**
   * Активировать чат (для heartbeat)
   */
  activateChat(chatId: string): void {
    this.socket?.emit('chat:activate', { chatId });
  }

  /**
   * Деактивировать чат
   */
  deactivateChat(chatId: string): void {
    this.socket?.emit('chat:deactivate', { chatId });
  }

  /**
   * Проверить, подключен ли сокет
   */
  isConnected(): boolean {
    return this.socket?.connected || false;
  }

  /**
   * Отключиться и очистить ресурсы
   */
  disconnect(): void {
    if (this.socket) {
      this.socket.removeAllListeners();
      this.socket.disconnect();
    }
    this.removeAllListeners();
    this.isInitialized = false;
    console.log('[ChatWebSocket] Service disconnected and cleaned up');
  }
}

// Singleton instance
export const chatWebSocketService = new WebSocketService();