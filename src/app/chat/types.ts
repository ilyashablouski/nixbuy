import type { RefObject } from 'react';

export enum MessageTypeEnum {
  USER = 'user', // Обычное сообщение пользователя
  SYSTEM = 'system', // Системное сообщение
  FILE = 'file', // Файл
  VOICE = 'voice', // Голосовое сообщение
  IMAGE = 'image', // Изображение
  VIDEO = 'video', // Видео
  DOCUMENT = 'document', // Документ
}

export enum SystemMessageActionEnum {
  CONFIRM_DATA = 'confirm_data', //подтвердить данные (для продавца)
  CONFIRM_PAYMENT = 'confirm_payment', //подтвердить оплату (для покупателя)
  LEAVE_REVIEW = 'leave_review', //оставить отзыв (для покупателя)
}

export interface ChatType {
  id: string;
  name: string;
  avatar: string | null;
  online?: boolean;
  messages: Message[];
  chatType?: string;
  unreadCount?: number;
  // New architecture fields
  otherParticipantId: number;
  otherParticipant: {
    id: number;
    name: string;
    nameShort: string;
    online: boolean;
    avatar?: string | null;
  };
  timer?: number | null;
  timerDuration?: number;
}

export type ChatMessagesProps = {
  chat: ChatType;
  mySales?: any;
  myPurchases?: any;
};

export type ChatCardProps = {
  chatId: string;
  chatName: string;
  message: Message;
  unreadCount?: number;
  isActive: boolean;
  onClick: () => void;
  isSupport?: boolean;
  avatar?: string;
  online?: boolean;
};

export interface MessageActionData {
  customerId: number;
  productId: number;
  purchaseId: number;
  sellerId: number;
  deadline?: string; // ISO string дата дедлайна
  timerDurationHours?: number; // Длительность таймера в часах для CONFIRM_DATA
  timerDurationDays?: number; // Длительность таймера в днях для CONFIRM_PAYMENT
}

export interface Message {
  id: string;
  chatId: string;
  senderId: string | null;
  text: string;
  createdAt: string;
  read?: boolean;
  actionType?: SystemMessageActionEnum | null;
  actionData?: MessageActionData | null;
  systemMessage?: string | null;
  systemTitle?: string | null;
  buttonText?: string | null;
  isPressed?: boolean; //нажата ли кнопка в системном сообщении
  customerId?: number | undefined;
  messageType?: MessageTypeEnum;
  fileName?: string; // Оригинальное имя файла
  fileUrl?: string; // URL для скачивания/просмотра
  fileType?: string; // MIME тип
  to?: number | null;
  recipientRole?: string;
  fileSize?: number; // Размер в байтах
  duration?: number; // Длительность для аудио/видео
  metadata?: {
    // Дополнительные метаданные
    key: string; // Ключ в S3
    originalName: string;
  };

  nameShort?: string; // Короткое имя отправителя
  isSystem?: boolean; // Системное сообщение
}

export interface MessagesListProps {
  chatId: string;
  messages: Message[];
  ownerId?: string;
  currentUserId?: string;
  containerRef?: RefObject<HTMLDivElement | null>;
}

export interface ChatListProps {
  chats: ChatType[];
  activeChatId: string | null;
  onSelect: (id: string) => void;
}

export interface ChatInputProps {
  chatId: string;
  senderId: string;
  owner?: {
    id: number;
    name: string;
    avatar: string;
  };
  sendMessage?: (text: string | null, file?: { file: any; type: MessageTypeEnum }) => void;
  onMessageSent?: () => void;
}

export interface SearchInputProps {
  value: string;
  placeholder?: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  className?: string;
}

export interface User {
  id: number;
  name: string;
  avatar: string | null;
  email?: string;
  blocked?: boolean;
}

// ChatHeader

export type ChatHeaderProps = {
  chatName: string;
  avatar: string;
  online: boolean;
  onBack?: () => void;
  className?: string;
};

// ChatMessages

export interface SocketMessage extends Message {
  updatedAt?: string;
}

interface SocketChat {
  id: string;
}

export interface CreateMessagePayload {
  ok: boolean;
  data: {
    message: SocketMessage;
    chat: SocketChat;
    newChat: boolean;
  };
  message?: string;
}

export interface GetMessagesPayload {
  ok: boolean;
  data: {
    messages: SocketMessage[];
    lastId: string | null;
  };
  message?: string;
}

export interface ExtendedChatMessagesProps extends ChatMessagesProps {
  onBack: () => void;
}

export interface OptimizedChatMessagesProps {
  activeChatId: string;
  onBack?: () => void;
}
