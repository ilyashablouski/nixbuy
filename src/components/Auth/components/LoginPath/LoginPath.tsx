"use client";

import { FC, useState } from "react";

import { AUTH_PATHS } from "../../constants/AUTH_PATHS";
import { SwitchLoginActiveForm } from "../SwitchLoginActiveForm";

interface IProps {
  activePath: string;
  setActivePathHandler: (value: string) => void;
}

export const LoginPath: FC<IProps> = ({ activePath, setActivePathHandler }) => {
  const [activeForm, setActiveForm] = useState(AUTH_PATHS.logInSteps.logIn);

  const setActiveFormHandler = (value: string) => {
    setActiveForm(value);
  };

  return (
    <SwitchLoginActiveForm
      activePath={activePath}
      activeForm={activeForm}
      setActivePathHandler={setActivePathHandler}
      setActiveFormHandler={setActiveFormHandler}
    />
  );
};
