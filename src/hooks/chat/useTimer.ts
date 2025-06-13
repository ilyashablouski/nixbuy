import { useCallback, useEffect, useState } from 'react';

import { useAppSelector } from '@/store/hooks/hooks';
import { selectIsInsuranceSelected, selectIsOperatorCheckSelected } from '@/store/slices/payments/paymentsSlice';
import { formatPurchaseMessages } from '@/utils/messages';

interface UseTimerProps {
  initialDuration: number;
  onTimerEnd: (chatId: string | null) => void;
  currentChatId: string | null;
  sendSystemMessage: (
    buyerMessage: string,
    sellerMessage: string,
    options: { operatorCheck: boolean; insurance: boolean },
    chatId: string | null,
  ) => Promise<string | undefined>;
  productId: number | null;
  productTitle: string;
  startTimer: boolean; // Пропс для активации таймера
}

const getDeadline = () => {
  const now = new Date();
  now.setHours(now.getHours() + 24);
  return now.toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const calculateRemainingTime = (endTime: string): number => {
  const end = new Date(endTime).getTime();
  const now = new Date().getTime();
  return Math.max(0, Math.floor((end - now) / 1000));
};

//TODO: убрать комментарии, как будет готова проверка оператором

const useTimer = ({
  initialDuration,
  onTimerEnd,
  currentChatId,
  sendSystemMessage,
  productId,
  productTitle,
  startTimer
}: UseTimerProps) => {

  const isInsuranceSelected = useAppSelector(selectIsInsuranceSelected);
  const isOperatorCheckSelected = useAppSelector(selectIsOperatorCheckSelected);

  const [timer, setTimer] = useState<number | undefined>(undefined);
  const [timerDuration, setTimerDuration] = useState<number | undefined>(undefined);
  const [isConfirmationSent, setIsConfirmationSent] = useState<boolean>(() => {
    return localStorage.getItem(`confirmationSent_${currentChatId}_${productId}`) === 'true';
  });
  const [isOperatorMessageSent, setIsOperatorMessageSent] = useState<boolean>(() => {
    return localStorage.getItem(`operatorMessageSent_${currentChatId}_${productId}`) === 'true';
  });

  const handleTimerEnd = useCallback(() => {
    if (!currentChatId || !productId) return;

    const formattedDeadline = getDeadline();
    const { buyerMessageText: originalBuyerMessage, sellerMessageText } = formatPurchaseMessages(
      productTitle,
      formattedDeadline,
    );

    const buyerMessageText = `✅ Всё супер с этим объявлением!\nОператор проверил — заказ подтверждён.\n${originalBuyerMessage}`;

    sendSystemMessage(
      buyerMessageText,
      sellerMessageText,
      { operatorCheck: false, insurance: isInsuranceSelected },
      currentChatId,
    ).then(() => {
      setTimerDuration(7 * 24 * 60 * 60);
      setTimer(7 * 24 * 60 * 60);
      setIsConfirmationSent(true);
      localStorage.setItem(`confirmationSent_${currentChatId}_${productId}`, 'true');

      const now = new Date();
      const newEndTime = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
      localStorage.setItem(`timerEnd_${currentChatId}_${productId}`, newEndTime.toISOString());

      if (onTimerEnd) onTimerEnd(currentChatId);
    });
  }, [currentChatId, productId, productTitle, sendSystemMessage, isInsuranceSelected, onTimerEnd]);

  useEffect(() => {
    if (!currentChatId || !productId) return;

    const endTimeKey = `timerEnd_${currentChatId}_${productId}`;
    const savedEndTime = localStorage.getItem(endTimeKey);

    if (startTimer && !savedEndTime) {

      const now = new Date();
      const endTime = isOperatorCheckSelected
        ? new Date(now.getTime() + initialDuration * 1000)
        : new Date(now.getTime() + 24 * 60 * 60 * 1000); // 24 часа по умолчанию
      const newSavedEndTime = endTime.toISOString();
      localStorage.setItem(endTimeKey, newSavedEndTime);
      const remainingTime = calculateRemainingTime(newSavedEndTime);
      setTimer(remainingTime);
      setTimerDuration(remainingTime);

      if (isOperatorCheckSelected && !isOperatorMessageSent && !isConfirmationSent) {
        sendSystemMessage(
          '🛡 Ваш заказ проверяется оператором. Это займёт до 15 минут.',
          '🛡 Ваш заказ проверяется оператором. Это займёт до 15 минут.',
          { operatorCheck: false, insurance: isInsuranceSelected },
          currentChatId,
        ).then(() => {
          setIsOperatorMessageSent(true);
          localStorage.setItem(`operatorMessageSent_${currentChatId}_${productId}`, 'true');
        });
      }
    }

    if (savedEndTime && timer === undefined) {
      const remainingTime = calculateRemainingTime(savedEndTime);
      setTimer(remainingTime);
      setTimerDuration(remainingTime);
    }

    if (savedEndTime) {
      const interval = setInterval(() => {
        const remainingTime = calculateRemainingTime(savedEndTime);
        if (timer !== remainingTime) {
          setTimer(remainingTime);
          setTimerDuration(remainingTime);
        }

        if (remainingTime <= 0 && isOperatorCheckSelected && !isConfirmationSent) {
          clearInterval(interval);
          handleTimerEnd();
        }
      }, 1000);

      return () => clearInterval(interval);
    }

  }, [startTimer, initialDuration, currentChatId, sendSystemMessage, productId, timer, isOperatorMessageSent, isConfirmationSent, handleTimerEnd, isOperatorCheckSelected, isInsuranceSelected]);

  // Очистка localStorage после завершения второго таймера
  useEffect(() => {
    if (timer === 0 && isConfirmationSent && currentChatId && productId) {
      localStorage.removeItem(`timerEnd_${currentChatId}_${productId}`);
      localStorage.removeItem(`confirmationSent_${currentChatId}_${productId}`);
      localStorage.removeItem(`operatorMessageSent_${currentChatId}_${productId}`);
      setIsOperatorMessageSent(false);
    }
  }, [timer, isConfirmationSent, currentChatId, productId]);

  return { timer, timerDuration };
};

export default useTimer;