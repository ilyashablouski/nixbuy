"use client";

import { FC } from "react";

import { AUTH_PATHS } from "../../constants/AUTH_PATHS";
import { CreateNewPasswordForm } from "../CreateNewPasswordForm";
import { FormWithContentWrapper } from "../FormWithContentWrapper";
import { RecoveryPasswordForm } from "../RecoveryPasswordForm";

interface IProps {
  activePath: string;
  activeForm: string;
  setActivePathHandler: (value: string) => void;
  setActiveFormHandler: (value: string) => void;
}

export const SwitchRecoveryPasswordActiveForm: FC<IProps> = ({
  activePath,
  activeForm,
  setActivePathHandler,
  setActiveFormHandler,
}) => {
  switch (activeForm) {
    case AUTH_PATHS.recoveryPassSteps.recoveryPass:
      return (
        <RecoveryPasswordForm setActiveFormHandler={setActiveFormHandler} />
      );
    case AUTH_PATHS.recoveryPassSteps.createNewPass:
      return <CreateNewPasswordForm />;
    default:
      return (
        <FormWithContentWrapper
          key={activeForm}
          activePath={activePath}
          setActivePathHandler={setActivePathHandler}
        >
          <RecoveryPasswordForm setActiveFormHandler={setActiveFormHandler} />;
        </FormWithContentWrapper>
      );
  }
};
