import React from 'react';

import styles from './Timer.module.scss';
import { useTimer } from '../../hooks/useTimer';
import { SystemMessageActionEnum } from '../../types';

interface TimerProps {
  deadline?: string;
  actionType: SystemMessageActionEnum;
  timerDurationHours?: number;
  timerDurationDays?: number;
}

export const Timer: React.FC<TimerProps> = ({ 
  deadline, 
  actionType, 
  timerDurationHours, 
  timerDurationDays 
}) => {
  const { timeLeft, isExpired } = useTimer(deadline);

  if (!deadline) {
    return null;
  }

  const getTimerLabel = () => {
    if (actionType === SystemMessageActionEnum.CONFIRM_DATA) {
      return timerDurationHours === 24 ? 'Осталось времени (24 часа):' : 'Осталось времени:';
    } else if (actionType === SystemMessageActionEnum.CONFIRM_PAYMENT) {
      return timerDurationDays === 7 ? 'Осталось времени (7 дней):' : 'Осталось времени:';
    }
    return 'Осталось времени:';
  };

  const getTimerIcon = () => {
    if (actionType === SystemMessageActionEnum.CONFIRM_DATA) {
      return '⏰'; // Для продавца - подтверждение данных за 24 часа
    } else if (actionType === SystemMessageActionEnum.CONFIRM_PAYMENT) {
      return '⌛'; // Для покупателя - подтверждение получения за 7 дней
    }
    return '⏱️';
  };

  return (
    <div className={`${styles.timer} ${isExpired ? styles.expired : ''}`}>
      <div className={styles.timerHeader}>
        <span className={styles.timerIcon}>{getTimerIcon()}</span>
        <span className={styles.timerLabel}>{getTimerLabel()}</span>
      </div>
      <div className={`${styles.timerValue} ${isExpired ? styles.expiredValue : ''}`}>
        {timeLeft}
      </div>
    </div>
  );
};