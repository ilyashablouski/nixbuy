import { FC } from 'react';

import styles from './forms.module.scss';
import { Portal } from '@/components/Portal';
import { TwoFactorAuthForm } from '@/components/TwoFactorAuthForm';

type Props = {
  onClose: () => void;
};

export const TwoFactory: FC<Props> = ({ onClose }) => {
  return (
    <Portal>
      <div className={styles.form}>
        <div className={styles.form__container}>
          <TwoFactorAuthForm onClose={onClose} />
        </div>
      </div>
    </Portal>
  );
};
