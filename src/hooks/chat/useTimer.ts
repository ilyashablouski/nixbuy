import { useCallback, useEffect, useState } from 'react';

import { useAppSelector } from '@/store/hooks/hooks';
import { selectIsInsuranceSelected, selectIsOperatorCheckSelected, selectIsPurchaseTimerStarted } from '@/store/slices/payments/paymentsSlice';

interface UseTimerProps {
  initialDuration: number;
  onTimerEnd: (chatId: string | null) => void;
  currentChatId: string | null;
  productId: number | null;
  productTitle: string;
  startTimer: boolean; // Пропс для активации таймера
}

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
  productId,
  startTimer
}: UseTimerProps) => {

  const isInsuranceSelected = useAppSelector(selectIsInsuranceSelected);
  const isOperatorCheckSelected = useAppSelector(selectIsOperatorCheckSelected);

  const isPurchaseTimerStarted = useAppSelector(selectIsPurchaseTimerStarted);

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

    setTimerDuration(7 * 24 * 60 * 60);
    setTimer(7 * 24 * 60 * 60);
    setIsConfirmationSent(true);
    localStorage.setItem(`confirmationSent_${currentChatId}_${productId}`, 'true');

    const now = new Date();
    const newEndTime = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    localStorage.setItem(`timerEnd_${currentChatId}_${productId}`, newEndTime.toISOString());

    if (onTimerEnd) onTimerEnd(currentChatId);
  }, [currentChatId, productId, onTimerEnd]);

  useEffect(() => {
    if (!currentChatId || !productId) return;

    const endTimeKey = `timerEnd_${currentChatId}_${productId}`;
    const savedEndTime = localStorage.getItem(endTimeKey);

    if (isPurchaseTimerStarted && !savedEndTime) {

      const now = new Date();
      const endTime = isOperatorCheckSelected
        ? new Date(now.getTime() + initialDuration * 1000)
        : new Date(now.getTime() + 24 * 60 * 60 * 1000); // 24 часа по умолчанию
      const newSavedEndTime = endTime.toISOString();
      localStorage.setItem(endTimeKey, newSavedEndTime);
      const remainingTime = calculateRemainingTime(newSavedEndTime);
      setTimer(remainingTime);
      setTimerDuration(remainingTime);

      // if (isOperatorCheckSelected && !isOperatorMessageSent && !isConfirmationSent) {
      //   // TODO
      //   setIsOperatorMessageSent(true);
      //   localStorage.setItem(`operatorMessageSent_${currentChatId}_${productId}`, 'true');
      // }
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

  }, [isPurchaseTimerStarted, initialDuration, currentChatId, productId, timer, isOperatorMessageSent, isConfirmationSent, handleTimerEnd, isOperatorCheckSelected, isInsuranceSelected]);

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