"use client";

import { FC } from "react";

import { AUTH_PATHS } from "../../constants/AUTH_PATHS";
import { LoginPath } from "../LoginPath";
import { RecoveryPasswordPath } from "../RecoveryPasswordPath";
import { RegistrationPath } from "../RegistrationPath";

interface IProps {
  activePath: string;
  setActivePathHandler: (value: string) => void;
}

export const SwitchAuthPath: FC<IProps> = ({
  activePath,
  setActivePathHandler,
}) => {
  switch (activePath) {
    case AUTH_PATHS.registration:
      return (
        <RegistrationPath
          key={activePath}
          activePath={activePath}
          setActivePathHandler={setActivePathHandler}
        />
      );
    case AUTH_PATHS.recoveryPass:
      return (
        <RecoveryPasswordPath
          key={activePath}
          activePath={activePath}
          setActivePathHandler={setActivePathHandler}
        />
      );
    default:
      return (
        <LoginPath
          key={activePath}
          activePath={activePath}
          setActivePathHandler={setActivePathHandler}
        />
      );
  }
};
