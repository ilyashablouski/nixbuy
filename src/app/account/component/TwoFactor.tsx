import { FC } from 'react';

import styles from './forms.module.scss';
import { Portal } from '@/components/Portal';
import { TwoFactorAuthForm } from '@/components/TwoFactorAuthForm';

type Props = {
  type: 'confirm' | 'enable';
  onClose: () => void;
};

export const TwoFactory: FC<Props> = (props: Props) => {
  return (
    <Portal>
      <div className={styles.form}>
        <div className={styles.form__container}>
          <TwoFactorAuthForm {...props} />
        </div>
      </div>
    </Portal>
  );
};
