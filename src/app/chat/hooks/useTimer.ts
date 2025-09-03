import { useState, useEffect } from 'react';

interface UseTimerResult {
  timeLeft: string;
  isExpired: boolean;
  totalSeconds: number;
}

export const useTimer = (deadline: string | undefined): UseTimerResult => {
  const [timeLeft, setTimeLeft] = useState<string>('');
  const [isExpired, setIsExpired] = useState<boolean>(false);
  const [totalSeconds, setTotalSeconds] = useState<number>(0);

  useEffect(() => {
    if (!deadline) {
      return;
    }

    const updateTimer = () => {
      const now = new Date().getTime();
      const deadlineTime = new Date(deadline).getTime();
      const difference = deadlineTime - now;

      if (difference > 0) {
        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((difference % (1000 * 60)) / 1000);

        let timeString = '';
        if (days > 0) {
          timeString = `${days}д ${hours}ч ${minutes}м`;
        } else if (hours > 0) {
          timeString = `${hours}ч ${minutes}м`;
        } else {
          timeString = `${minutes}м ${seconds}с`;
        }

        setTimeLeft(timeString);
        setIsExpired(false);
        setTotalSeconds(Math.floor(difference / 1000));
      } else {
        setTimeLeft('Истёк');
        setIsExpired(true);
        setTotalSeconds(0);
      }
    };

    // Обновляем сразу
    updateTimer();

    // Затем каждую секунду
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [deadline]);

  return {
    timeLeft,
    isExpired,
    totalSeconds,
  };
};