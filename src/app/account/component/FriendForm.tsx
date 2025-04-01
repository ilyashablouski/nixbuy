import { FC } from 'react';

import styles from './forms.module.scss';
import { InviteFriendForm } from '@/components/InviteFriendForm';
import { Portal } from '@/components/Portal';

type Props = {
  onClose: () => void;
};

export const FriendForm: FC<Props> = ({ onClose }) => {
  return (
    <Portal>
      <div className={styles.form}>
        <div className={styles.form__container}>
          <InviteFriendForm onClouse={onClose} />
        </div>
      </div>
    </Portal>
  );
};
