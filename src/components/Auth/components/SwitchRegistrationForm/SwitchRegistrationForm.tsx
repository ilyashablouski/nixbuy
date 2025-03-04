"use client";

import { FC } from "react";

import { FormWithContentWrapper } from "../FormWithContentWrapper";
import { RegistrationForm } from "../RegistrationForm";

interface IProps {
  activePath: string;
  activeForm: string;
  setActivePathHandler: (value: string) => void;
}

export const SwitchRegistrationForm: FC<IProps> = ({
  activePath,
  activeForm,
  setActivePathHandler,
}) => {
  switch (activeForm) {
    default:
      return (
        <FormWithContentWrapper
          key={activeForm}
          activePath={activePath}
          setActivePathHandler={setActivePathHandler}
        >
          <RegistrationForm />
        </FormWithContentWrapper>
      );
  }
};
