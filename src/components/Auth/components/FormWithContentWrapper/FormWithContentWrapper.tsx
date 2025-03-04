"use client";

import { FC, ReactNode } from "react";

import styles from "./FormWithContentWrapper.module.scss";
import { AUTH_PATHS } from "../../constants/AUTH_PATHS";
import { Services } from "../Services";
import { CustomButton } from "@/components/CustomButton";
import { CustomCaption } from "@/components/CustomCaption";
import { CustomTabs } from "@/components/CustomTabs";

interface IProps {
  children: ReactNode;
  activePath: string;
  setActivePathHandler: (value: string) => void;
}

export const FormWithContentWrapper: FC<IProps> = ({
  children,
  activePath,
  setActivePathHandler,
}) => {
  const forgotPasswordHandler = () => {
    setActivePathHandler(AUTH_PATHS.recoveryPass);
  };

  return (
    <div className={styles.root}>
      <div className={styles.wrapperCustomTabs}>
        <CustomTabs
          tabs={[
            {
              id: AUTH_PATHS.logIn,
              name: "Вход",
            },
            {
              id: AUTH_PATHS.registration,
              name: "Регистрация",
            },
          ]}
          activeTab={activePath}
          setActiveTabHandler={setActivePathHandler}
        />
        {children}
      </div>
      <div>
        <Services
          title={
            activePath === AUTH_PATHS.logIn
              ? "Вход через сервисы"
              : "Регистрация через сервисы"
          }
        />
      </div>
      {activePath === AUTH_PATHS.logIn && (
        <CustomButton
          theme="withoutStyles"
          className={styles.forgotPassword}
          onClick={forgotPasswordHandler}
        >
          <CustomCaption as="c3">Забыли пароль?</CustomCaption>
        </CustomButton>
      )}
    </div>
  );
};
