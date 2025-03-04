"use client";

import { FC, useState } from "react";

import { CustomButton } from "../CustomButton";
import styles from "./Auth.module.scss";
import { SwitchAuthPath } from "./components/SwitchAuthPath";
import { AUTH_PATHS } from "./constants/AUTH_PATHS";
import useWindowWidth from "@/hooks/useWindowWidth";

import CloseIcon from "@/assets/icons/CloseIcon.svg";

interface IProps {
  onClose: () => void;
}

export const Auth: FC<IProps> = ({ onClose }) => {
  const [activePath, setActivePath] = useState(AUTH_PATHS.logIn);

  const windowWidth = useWindowWidth();

  const setActivePathHandler = (value: string) => {
    setActivePath(value);
  };

  return (
    <div className={styles.root}>
      {windowWidth && windowWidth > 768 - 0.2 && (
        <CustomButton
          theme="imageOutline"
          className={styles.closeBtn}
          onClick={onClose}
        >
          <CloseIcon className={styles.closeIcon} />
        </CustomButton>
      )}
      <SwitchAuthPath
        activePath={activePath}
        setActivePathHandler={setActivePathHandler}
      />
    </div>
  );
};
