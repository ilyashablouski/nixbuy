import { useEffect, useState, useCallback } from 'react';

import { formatPurchaseMessages } from '@/utils/messages';

interface UseTimerProps {
  initialDuration: number;
  onTimerEnd: (chatId: string | null) => void;
  operatorCheck: boolean;
  currentChatId: string | null;
  sendSystemMessage: (
    buyerMessage: string,
    sellerMessage: string,
    options: { operatorCheck: boolean; insurance: boolean },
    chatId: string | null,
  ) => Promise<void>;
  insurance: boolean;
  productTitle: string;
  price: number;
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

const useTimer = ({
  initialDuration,
  onTimerEnd,
  operatorCheck,
  currentChatId,
  sendSystemMessage,
  insurance,
  productTitle,
}: UseTimerProps) => {
  const [timer, setTimer] = useState<number | null>(null);
  const [timerDuration, setTimerDuration] = useState<number>(0);
  const [isConfirmationSent, setIsConfirmationSent] = useState<boolean>(() => {
    return localStorage.getItem(`confirmationSent_${currentChatId}`) === 'true';
  });
  const [isOperatorMessageSent, setIsOperatorMessageSent] = useState<boolean>(() => {
    return localStorage.getItem(`operatorMessageSent_${currentChatId}`) === 'true';
  });

  const handleTimerEnd = useCallback(() => {
    if (!currentChatId) return;

    const formattedDeadline = getDeadline();
    const { buyerMessageText: originalBuyerMessage, sellerMessageText } = formatPurchaseMessages(
      productTitle,
      formattedDeadline,
    );

    const buyerMessageText = `✅ Всё супер с этим объявлением!\nОператор проверил — заказ подтверждён.\n${originalBuyerMessage}`;

    sendSystemMessage(
      buyerMessageText,
      sellerMessageText,
      { operatorCheck: false, insurance },
      currentChatId,
    ).then(() => {
      setTimerDuration(7 * 24 * 60 * 60);
      setTimer(7 * 24 * 60 * 60);
      setIsConfirmationSent(true);
      localStorage.setItem(`confirmationSent_${currentChatId}`, 'true');

      const now = new Date();
      const newEndTime = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
      localStorage.setItem(`timerEnd_${currentChatId}`, newEndTime.toISOString());

      if (onTimerEnd) onTimerEnd(currentChatId);
    });
  }, [currentChatId, sendSystemMessage, insurance, productTitle, onTimerEnd]);

  useEffect(() => {
    if (!currentChatId) return;

    const endTimeKey = `timerEnd_${currentChatId}`;
    let savedEndTime = localStorage.getItem(endTimeKey);

    if (!savedEndTime && initialDuration > 0 && operatorCheck && !isOperatorMessageSent && !isConfirmationSent) {
      const now = new Date();
      const endTime = new Date(now.getTime() + initialDuration * 1000);
      localStorage.setItem(endTimeKey, endTime.toISOString());
      setTimer(initialDuration);
      setTimerDuration(initialDuration);

      sendSystemMessage(
        '🛡 Ваш заказ проверяется оператором. Это займёт до 15 минут.',
        '🛡 Ваш заказ проверяется оператором. Это займёт до 15 минут.',
        { operatorCheck: false, insurance },
        currentChatId,
      ).then(() => {
        setIsOperatorMessageSent(true);
        localStorage.setItem(`operatorMessageSent_${currentChatId}`, 'true');
      });
    }

    if (savedEndTime || (initialDuration > 0 && operatorCheck && !isOperatorMessageSent && !isConfirmationSent)) {
      savedEndTime = localStorage.getItem(endTimeKey); 
      if (!savedEndTime) return;

      const interval = setInterval(() => {
        const remainingTime = calculateRemainingTime(savedEndTime!);
        setTimer((prev) => (prev !== remainingTime ? remainingTime : prev));

        if (remainingTime <= 0 && operatorCheck && !isConfirmationSent) {
          clearInterval(interval);
          handleTimerEnd();
        }
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [initialDuration, operatorCheck, currentChatId, sendSystemMessage, insurance, isOperatorMessageSent, isConfirmationSent, handleTimerEnd]);

  useEffect(() => {
    if (timer === 0 && isConfirmationSent && currentChatId) {
      localStorage.removeItem(`timerEnd_${currentChatId}`);
      localStorage.removeItem(`confirmationSent_${currentChatId}`);
      localStorage.removeItem(`operatorMessageSent_${currentChatId}`);
    }
  }, [timer, isConfirmationSent, currentChatId]);

  return { timer, timerDuration };
};

export default useTimer;