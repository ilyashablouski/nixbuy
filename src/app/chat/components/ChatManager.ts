import { Socket } from 'socket.io-client';

interface ServerResponse<T> {
  ok: boolean;
  data?: T;
  error?: string;
}

interface Notification {
  text: string;
  createdAt: string;
  read: boolean;
}

interface ChatActivationResponse {
  chatId: string;
}

type ChatSocket = Socket;

export class ChatManager {
  private socket: ChatSocket;
  private currentChatId: string | null;
  private heartbeatInterval: NodeJS.Timeout | null;
  private readonly heartbeatDelay: number;

  constructor(socket: ChatSocket) {
    this.socket = socket;
    this.currentChatId = null;
    this.heartbeatInterval = null;
    this.heartbeatDelay = 20000; // 20 секунд

    this.socket.on('chat:setActive:response', this.onSetActiveResponse.bind(this));
    this.socket.on('chat:setInactive:response', this.onSetInactiveResponse.bind(this));
    this.socket.on('notification:get', this.onNotificationReceived.bind(this));
  }

  /**
   * Открыть чат и начать отслеживание активности
   * @param chatId - ID чата
   */
  public openChat(chatId: string): void {
    console.log(`🎯 Открываем чат: ${chatId}`);

    // Закрываем предыдущий чат, если он открыт
    if (this.currentChatId && this.currentChatId !== chatId) {
      this.closeCurrentChat();
    }

    this.currentChatId = chatId;

    // Устанавливаем активность
    this.socket.emit('chat:setActive', { chatId });
    console.log(`📤 Отправлен chat:setActive для чата: ${chatId}`);

    // Запускаем heartbeat
    this.startHeartbeat();

    // Загружаем чат
    this.socket.emit('chat:get', { chatId });
  }

  /**
   * Закрыть текущий чат
   */
  public closeCurrentChat(): void {
    if (!this.currentChatId) return;

    console.log(`❌ Закрываем чат: ${this.currentChatId}`);

    // Убираем активность
    this.socket.emit('chat:setInactive', { chatId: this.currentChatId });
    console.log(`📤 Отправлен chat:setInactive для чата: ${this.currentChatId}`);

    // Останавливаем heartbeat
    this.stopHeartbeat();

    this.currentChatId = null;
  }

  /**
   * Запуск heartbeat для поддержания активности
   */
  private startHeartbeat(): void {
    this.stopHeartbeat(); // Очищаем предыдущий интервал

    this.heartbeatInterval = setInterval(() => {
      if (this.currentChatId) {
        console.log(`💓 Heartbeat для чата: ${this.currentChatId}`);
        this.socket.emit('chat:heartbeat', { chatId: this.currentChatId });
      }
    }, this.heartbeatDelay);
  }

  /**
   * Остановка heartbeat
   */
  private stopHeartbeat(): void {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
      console.log('⏹️ Heartbeat остановлен');
    }
  }

  /**
   * Проверка активен ли чат
   */
  public isActive(): boolean {
    return this.currentChatId !== null;
  }

  /**
   * Получить ID текущего чата
   */
  public getCurrentChatId(): string | null {
    return this.currentChatId;
  }

  /**
   * Обработчик ответа сервера на chat:setActive
   * @param response - Ответ сервера
   */
  private onSetActiveResponse(response: ServerResponse<ChatActivationResponse>): void {
    console.log('✅ Чат активирован:', response);
  }

  /**
   * Обработчик ответа сервера на chat:setInactive
   * @param response - Ответ сервера
   */
  private onSetInactiveResponse(response: ServerResponse<ChatActivationResponse>): void {
    console.log('⭕ Чат деактивирован:', response);
  }

  /**
   * Обработчик уведомлений для отладки
   * @param response - Ответ сервера с уведомлением
   */
  private onNotificationReceived(response: ServerResponse<Notification>): void {
    if (response.ok) {
      console.log('🔔 Получено уведомление:', response.data);
      console.warn('⚠️ Уведомление получено, возможно, чат не отмечен как активный!');
    }
  }

  /**
   * Очистка при уходе со страницы
   */
  public cleanup(): void {
    this.closeCurrentChat();
  }
}