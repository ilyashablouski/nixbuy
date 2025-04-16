'use client';

import { FC, useState } from 'react';

import { AUTH_PATHS } from '../../constants/AUTH_PATHS';
import { FormWithContentWrapper } from '../FormWithContentWrapper';
import { LoginForm } from '../LoginForm';
import { TwoFactorAuthForm } from '../TwoFactorAuthForm';
import { ICredentials } from '@/types/auth/auth';

interface IProps {
  activeForm: string;
  setActiveFormHandler: (value: string) => void;
  onClose: () => void;
}

export const SwitchLoginActiveForm: FC<IProps> = ({ activeForm, setActiveFormHandler, onClose }) => {
  const [credentials, setCredentials] = useState<ICredentials>({
    login: '',
    password: '',
  });

  const saveCredentials = (savedCredentials: ICredentials) => {
    setCredentials(savedCredentials);
  };

  switch (activeForm) {
    case AUTH_PATHS.logInSteps.logInConfirm2fa:
      return <TwoFactorAuthForm type="confirm" onClose={onClose} credentials={credentials} />;
    default:
      return (
        <FormWithContentWrapper>
          <LoginForm
            setActiveFormHandler={setActiveFormHandler}
            onClose={onClose}
            saveCredentials={saveCredentials}
          />
        </FormWithContentWrapper>
      );
  }
};
