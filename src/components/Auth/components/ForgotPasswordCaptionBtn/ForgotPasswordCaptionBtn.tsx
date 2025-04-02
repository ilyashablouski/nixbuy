'use client';

import { FC } from 'react';

import styles from './ForgotPasswordCaptionBtn.module.scss';
import { AUTH_PATHS } from '@/components/Auth/constants/AUTH_PATHS';
import { CustomButton } from '@/components/CustomButton';
import { CustomCaption } from '@/components/CustomCaption';
import { useAppDispatch } from '@/store/hooks/hooks';
import { setAuthPath, setIsAuthPortal } from '@/store/slices/auth/authSlice';

interface IForgotPasswordCaptionBtnProps {
  onCloseForm: (onClose: boolean) => void;
  isProfile: boolean;
}

export const ForgotPasswordCaptionBtn: FC<IForgotPasswordCaptionBtnProps> = ({
  onCloseForm,
  isProfile = false,
}) => {
  const dispatch = useAppDispatch();

  const forgotPasswordHandler = () => {
    dispatch(setAuthPath(AUTH_PATHS.recoveryPass));
    if (isProfile) {
      onCloseForm(true);
      dispatch(setIsAuthPortal(true));
    }
  };

  return (
    <CustomButton theme="withoutStyles" className={styles.forgotPassword} onClick={forgotPasswordHandler}>
      <CustomCaption as="c3">Забыли пароль?</CustomCaption>
    </CustomButton>
  );
};
