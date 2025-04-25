import { FC } from 'react';

import styles from './forms.module.scss';
import { ChangePasswordForm } from '@/components/ChangePasswordForm';
import { Portal } from '@/components/Portal';

type Props = {
  onClose: () => void;
};

export const ChangePassword: FC<Props> = ({ onClose }) => {
  return (
    <Portal>
      <div className={styles.form}>
        <div className={styles.form__container}>
          <ChangePasswordForm onClose={onClose} />
        </div>
      </div>
    </Portal>
  );
};
