import { FC } from 'react';

import styles from './forms.module.scss';
import { NotificationsForm } from '@/components/NotificationsForm';
import { Portal } from '@/components/Portal';

type Props = {
  onClose: () => void;
};

export const Notification: FC<Props> = ({ onClose }) => {
  return (
    <Portal>
      <div className={styles.form}>
        <div className={styles.form__container}>
          <NotificationsForm onClose={onClose} />
        </div>
      </div>
    </Portal>
  );
};
