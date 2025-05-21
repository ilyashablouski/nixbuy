'use client';

import { FC } from 'react';

import { CustomButton } from '../CustomButton';
import { SwitchAuthPath } from './components/SwitchAuthPath';
import useWindowWidth from '@/hooks/useWindowWidth';
import { useAppDispatch } from '@/store/hooks/hooks';
import { resetAuthPath } from '@/store/slices/auth/authSlice';
import { resetRecoveryPassword } from '@/store/slices/auth/recoveryPasswordSlice';

import CloseIcon from '@/assets/icons/CloseIcon.svg';

import styles from '@/assets/styles/modules/modals.module.scss';

interface IProps {
  onClose: () => void;
}

export const Auth: FC<IProps> = ({ onClose }) => {
  const dispatch = useAppDispatch();

  const windowWidth = useWindowWidth();

  const handleCloseAuth = () => {
    dispatch(resetAuthPath());
    dispatch(resetRecoveryPassword());
    onClose();
  };

  return (
    <div className={styles.root}>
      {windowWidth && windowWidth > 768 - 0.2 && (
        <CustomButton theme="imageOutline" className={styles.closeBtn} onClick={handleCloseAuth}>
          <CloseIcon className={styles.closeIcon} />
        </CustomButton>
      )}
      <SwitchAuthPath onClose={onClose} />
    </div>
  );
};
