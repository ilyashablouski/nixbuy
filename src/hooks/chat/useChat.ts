import { useEffect, useCallback } from 'react';

import { useChatManager } from './useChatManager';
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import {
  setCurrentChat,
  selectCurrentChatWithMessages,
  selectChatWithStatus,
  selectChatMessages,
} from '@/store/slices/chat/newChatSlice';

/**
 * Хук для работы с конкретным чатом
 * Обеспечивает:
 * - Активацию/деактивацию чата
 * - Загрузку сообщений
 * - Отправку сообщений
 * - Автоматическую пометку как прочитанное
 */
export const useChat = (chatId: string | null) => {
  const dispatch = useAppDispatch();
  const { activateChat, deactivateChat, loadChatMessages, sendMessage, markMessagesAsRead } = useChatManager();
  
  // Селекторы
  const currentChatWithMessages = useAppSelector(selectCurrentChatWithMessages);
  const chat = useAppSelector(chatId ? selectChatWithStatus(chatId) : () => null);
  const messages = useAppSelector(chatId ? selectChatMessages(chatId) : () => []);

  /**
   * Активация чата при смене
   */
  useEffect(() => {
    if (chatId) {
      console.log('[useChat] Activating chat:', chatId);
      
      // Устанавливаем текущий чат
      dispatch(setCurrentChat(chatId));
      
      // Активируем чат для heartbeat
      activateChat(chatId);
      
      // Загружаем сообщения (будет загружено только один раз при активации)
      loadChatMessages(chatId);
    }

    return () => {
      if (chatId) {
        console.log('[useChat] Deactivating chat:', chatId);
        deactivateChat(chatId);
      }
    };
  }, [chatId, activateChat, deactivateChat, loadChatMessages, dispatch]);

  // Отдельный эффект для пометки сообщений как прочитанные
  useEffect(() => {
    if (chatId && messages.length > 0) {
      const unreadMessages = messages.filter(m => !m.read).map(m => m.id);
      if (unreadMessages.length > 0) {
        markMessagesAsRead(chatId, unreadMessages);
      }
    }
  }, [chatId, messages.length, markMessagesAsRead]);

  /**
   * Отправка сообщения
   */
  const handleSendMessage = useCallback((text: string, to?: number) => {
    if (!chatId || !text.trim()) return;
    
    console.log('[useChat] Sending message to chat:', chatId);
    sendMessage(chatId, text.trim(), to);
  }, [chatId, sendMessage]);

  /**
   * Загрузка более старых сообщений
   */
  const loadOlderMessages = useCallback(() => {
    if (!chatId) return;
    
    // Получаем актуальные сообщения на момент вызова
    const currentMessages = messages;
    if (currentMessages.length === 0) return;
    
    const oldestMessage = currentMessages[0];
    console.log('[useChat] Loading older messages before:', oldestMessage.id);
    loadChatMessages(chatId, parseInt(oldestMessage.id));
  }, [chatId, loadChatMessages]);

  /**
   * Получение информации о собеседнике
   */
  const getOtherParticipant = useCallback(() => {
    if (!chat || !chat.participants || chat.participants.length !== 2) {
      return null;
    }
    
    // TODO: Получать ID текущего пользователя из контекста/хука
    const currentUserId = 242; // Временно захардкожено
    
    return chat.participants.find(p => p.userId !== currentUserId)?.user || null;
  }, [chat]);

  return {
    // Данные чата
    chat,
    messages,
    otherParticipant: getOtherParticipant(),
    
    // Состояние
    isActive: chatId === currentChatWithMessages?.chat?.id,
    hasMessages: messages.length > 0,
    
    // Действия
    sendMessage: handleSendMessage,
    loadOlderMessages,
  };
};