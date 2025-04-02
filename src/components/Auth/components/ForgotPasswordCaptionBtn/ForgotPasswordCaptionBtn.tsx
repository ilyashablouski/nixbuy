'use client';

import styles from './ForgotPasswordCaptionBtn.module.scss';
import { AUTH_PATHS } from '@/components/Auth/constants/AUTH_PATHS';
import { CustomButton } from '@/components/CustomButton';
import { CustomCaption } from '@/components/CustomCaption';
import { useAppDispatch } from '@/store/hooks/hooks';
import { setAuthPath } from '@/store/slices/auth/authSlice';

export const ForgotPasswordCaptionBtn = () => {
  const dispatch = useAppDispatch();

  const forgotPasswordHandler = () => {
    dispatch(setAuthPath(AUTH_PATHS.recoveryPass));
  };

  return (
    <CustomButton theme="withoutStyles" className={styles.forgotPassword} onClick={forgotPasswordHandler}>
      <CustomCaption as="c3">Забыли пароль?</CustomCaption>
    </CustomButton>
  );
};
