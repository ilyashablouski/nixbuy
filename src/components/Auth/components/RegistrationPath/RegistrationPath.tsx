"use client";

import { FC, useState } from "react";

import { AUTH_PATHS } from "../../constants/AUTH_PATHS";
import { SwitchRegistrationForm } from "../SwitchRegistrationForm";

interface IProps {
  activePath: string;
  setActivePathHandler: (value: string) => void;
}

export const RegistrationPath: FC<IProps> = ({
  activePath,
  setActivePathHandler,
}) => {
  const [activeForm] = useState(AUTH_PATHS.registrationSteps.registration);

  return (
    <SwitchRegistrationForm
      activePath={activePath}
      activeForm={activeForm}
      setActivePathHandler={setActivePathHandler}
    />
  );
};
