import classNames from "classnames";
import { FC } from "react";

import { ITab } from "./types";
import { CustomButton } from "../CustomButton";
import styles from "./CustomTabs.module.scss";

interface IProps {
  tabs: ITab[];
  activeTab: string;
  setActiveTabHandler: (value: string) => void;
  className?: string;
  theme?: "green" | "yellow" | "white";
}

export const CustomTabs: FC<IProps> = ({
  tabs,
  activeTab,
  setActiveTabHandler,
  className,
  theme = "white"
}) => {
  return (
    <div className={classNames(styles.root, className)}>
      {tabs.map((item) => {
        return (
          <CustomButton
            key={item.id}
            className={classNames(styles.btn, 
              { [styles.activeBtn]: activeTab === item.id },
              { [styles.activeGreen]: activeTab === item.id && theme === "green" },
              { [styles.activeYellow]: activeTab === item.id && theme === "yellow" },
            )}
            onClick={() => setActiveTabHandler(item.id)}
          >
            {item.name}
          </CustomButton>
        );
      })}
    </div>
  );
};
