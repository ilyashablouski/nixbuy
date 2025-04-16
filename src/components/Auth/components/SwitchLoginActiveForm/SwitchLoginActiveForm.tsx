'use client';

import { FC } from 'react';

import { AUTH_PATHS } from '../../constants/AUTH_PATHS';
import { FormWithContentWrapper } from '../FormWithContentWrapper';
import { LoginForm } from '../LoginForm';
import { TwoFactorAuthForm } from '../TwoFactorAuthForm';

interface IProps {
  activeForm: string;
  setActiveFormHandler: (value: string) => void;
  onClose: () => void;
}

export const SwitchLoginActiveForm: FC<IProps> = ({ activeForm, setActiveFormHandler, onClose }) => {
  switch (activeForm) {
    case AUTH_PATHS.logInSteps.logInConfirm2fa:
      return <TwoFactorAuthForm type="confirm" onClose={onClose} />;
    default:
      return (
        <FormWithContentWrapper>
          <LoginForm setActiveFormHandler={setActiveFormHandler} onClose={onClose} />
        </FormWithContentWrapper>
      );
  }
};
