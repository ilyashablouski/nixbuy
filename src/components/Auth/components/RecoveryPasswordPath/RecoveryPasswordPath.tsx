"use client";

import { FC, useState } from "react";

import { AUTH_PATHS } from "../../constants/AUTH_PATHS";
import { SwitchRecoveryPasswordActiveForm } from "../SwitchRecoveryPasswordActiveForm";

interface IProps {
  activePath: string;
  setActivePathHandler: (value: string) => void;
}

export const RecoveryPasswordPath: FC<IProps> = ({
  activePath,
  setActivePathHandler,
}) => {
  const [activeForm, setActiveForm] = useState(
    AUTH_PATHS.recoveryPassSteps.recoveryPass
  );

  const setActiveFormHandler = (value: string) => {
    setActiveForm(value);
  };

  return (
    <SwitchRecoveryPasswordActiveForm
      activePath={activePath}
      activeForm={activeForm}
      setActivePathHandler={setActivePathHandler}
      setActiveFormHandler={setActiveFormHandler}
    />
  );
};
