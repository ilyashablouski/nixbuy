'use client';

import { FC, useState } from 'react';

import { AUTH_PATHS } from '../../constants/AUTH_PATHS';
import { FormWithContentWrapper } from '../FormWithContentWrapper';
import { LoginForm } from '../LoginForm';
import { TwoFactorAuthForm } from '../TwoFactorAuthForm';
import useLoginWith2faReq from '@/components/Auth/components/TwoFactorAuthForm/hooks/useLoginWith2faReq';
import { ICredentials } from '@/types/auth/auth';

interface IProps {
  activeForm: string;
  setActiveFormHandler: (value: string) => void;
  onClose: () => void;
}

export const SwitchLoginActiveForm: FC<IProps> = ({ activeForm, setActiveFormHandler, onClose }) => {
  //Todo: refactor this logic & move to 2fa slice
  const [credentials, setCredentials] = useState<ICredentials>({
    login: '',
    password: '',
    captchaToken: '',
  });

  const saveCredentials = (savedCredentials: ICredentials) => {
    setCredentials(savedCredentials);
  };

  const sendLogin2FaCodeReq = useLoginWith2faReq();

  switch (activeForm) {
    case AUTH_PATHS.logInSteps.logInConfirm2fa:
      return (
        <TwoFactorAuthForm
          type="confirm"
          onClose={onClose}
          sendReqWithCode={sendLogin2FaCodeReq}
          credentials={credentials}
        />
      );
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
