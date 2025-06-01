import { FC } from 'react';

import styles from './forms.module.scss';
import { Portal } from '@/components/Portal';
import { TelegramConnect } from '@/components/TelegramConnect';

type Props = {
  onClose: () => void;
};
export const Notification: FC<Props> = ({ onClose }) => {
  return (
    <Portal>
      <div className={styles.form}>
        <div className={styles.form__container}>
          <TelegramConnect onClose={onClose} />
        </div>
      </div>
    </Portal>
  );
};
