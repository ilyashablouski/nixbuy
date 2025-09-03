import React from 'react';

import { ClockIcon } from './ClockIcon';
import styles from './Timer.module.scss';
import { useTimer } from '../../hooks/useTimer';

interface TimerProps {
  deadline?: string;
}

export const Timer: React.FC<TimerProps> = ({ deadline }) => {
  const { timeLeft, isExpired } = useTimer(deadline);

  if (!deadline) {
    return null;
  }

  return (
    <div className={`${styles.timerBlock} ${isExpired ? styles.expired : ''}`}>
      <ClockIcon className={styles.timerIcon} size={14} />
      <span className={styles.timerValue}>
        {isExpired ? 'Время истекло' : timeLeft}
      </span>
    </div>
  );
};