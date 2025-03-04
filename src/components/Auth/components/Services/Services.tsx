import { FC } from "react";

import styles from "./Services.module.scss";
import { CustomButton } from "@/components/CustomButton";
import { CustomParagraph } from "@/components/CustomParagraph";

import GoogleIcon from "@/assets/icons/socials/GoogleIcon.svg";
import TelegramIcon from "@/assets/icons/socials/TelegramIcon.svg";
import VKIcon from "@/assets/icons/socials/VKIcon.svg";

interface IProps {
  title: string;
}

export const Services: FC<IProps> = ({ title }) => {
  return (
    <div className={styles.root}>
      <CustomParagraph as="b3">{title}</CustomParagraph>
      <div className={styles.btnsWrapper}>
        <CustomButton theme="imageOutline">
          <GoogleIcon />
        </CustomButton>
        <CustomButton theme="imageOutline">
          <VKIcon />
        </CustomButton>
        <CustomButton theme="imageOutline">
          <TelegramIcon />
        </CustomButton>
      </div>
    </div>
  );
};
