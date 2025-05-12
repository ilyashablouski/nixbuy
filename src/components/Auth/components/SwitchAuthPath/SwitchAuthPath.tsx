'use client';

import { FC } from 'react';

import { AUTH_PATHS } from '../../constants/AUTH_PATHS';
import { RecoveryPasswordPath } from '../RecoveryPasswordPath';
import { RegistrationPath } from '../RegistrationPath';
import { TwoFactorAuthForm } from '../TwoFactorAuthForm';
import { LoginPath } from '@/components/Auth/components/LoginPath';
import useResetPasswordWith2FaCodeReq from '@/components/Auth/components/TwoFactorAuthForm/hooks/useResetPasswordWith2FaCodeReq';
import { useAppSelector } from '@/store/hooks/hooks';
import { currentAuthPath } from '@/store/slices/auth/authSlice';

interface IProps {
  onClose: () => void;
}

export const SwitchAuthPath: FC<IProps> = ({ onClose }) => {
  const authPath = useAppSelector(currentAuthPath);

  const sendResetPassword2FaCodeReq = useResetPasswordWith2FaCodeReq();

  switch (authPath) {
    case AUTH_PATHS.registration:
      return <RegistrationPath />;
    case AUTH_PATHS.recoveryPass:
      return <RecoveryPasswordPath />;
    case AUTH_PATHS.logInCreate2fa:
      return <TwoFactorAuthForm type="enable" onClose={onClose} />;
    case AUTH_PATHS.confirm2fa:
      return (
        <TwoFactorAuthForm type="confirm" onClose={onClose} sendReqWithCode={sendResetPassword2FaCodeReq} />
      );
    default:
      return <LoginPath onClose={onClose} />;
  }
};
