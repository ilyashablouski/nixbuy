"use client";

import { FC } from "react";

import { AUTH_PATHS } from "../../constants/AUTH_PATHS";
import { FormWithContentWrapper } from "../FormWithContentWrapper";
import { LogInCode } from "../LogInCode";
import { LoginForm } from "../LoginForm";

interface IProps {
  activePath: string;
  activeForm: string;
  setActivePathHandler: (value: string) => void;
  setActiveFormHandler: (value: string) => void;
}

export const SwitchLoginActiveForm: FC<IProps> = ({
  activePath,
  activeForm,
  setActivePathHandler,
  setActiveFormHandler,
}) => {
  switch (activeForm) {
    case AUTH_PATHS.logInSteps.logInCode:
      return <LogInCode />;
    default:
      return (
        <FormWithContentWrapper
          key={activeForm}
          activePath={activePath}
          setActivePathHandler={setActivePathHandler}
        >
          <LoginForm setActiveFormHandler={setActiveFormHandler} />
        </FormWithContentWrapper>
      );
  }
};
