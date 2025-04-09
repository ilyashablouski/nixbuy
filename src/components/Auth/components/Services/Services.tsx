import { FC } from 'react';

import styles from './Services.module.scss';
import useTelegramAuth from '@/components/Auth/components/TelegramAuth/useTelegramAuth';
import { CustomButton } from '@/components/CustomButton';
import { CustomParagraph } from '@/components/CustomParagraph';

import GoogleIcon from '@/assets/icons/socials/GoogleIcon.svg';
import TelegramIcon from '@/assets/icons/socials/TelegramIcon.svg';
import VKIcon from '@/assets/icons/socials/VKIcon.svg';

interface IProps {
  title: string;
}

export const Services: FC<IProps> = ({ title }) => {
  const onGoogleClick = async () => {
    window.location.href = 'https://dev-api.nixbuy.com/v1/api/auth/google/login';
  };

  const onVKClick = () => {
    window.location.href = 'https://dev-api.nixbuy.com/v1/api/auth/vk/login';
  };

  const { startTelegramAuth } = useTelegramAuth();

  return (
    <div className={styles.root}>
      <CustomParagraph as="b3">{title}</CustomParagraph>
      <div className={styles.btnsWrapper}>
        <CustomButton theme="imageOutline" onClick={onGoogleClick}>
          <GoogleIcon />
        </CustomButton>
        <CustomButton theme="imageOutline" onClick={onVKClick}>
          <VKIcon />
        </CustomButton>
        <CustomButton theme="imageOutline" onClick={startTelegramAuth}>
          <TelegramIcon />
        </CustomButton>
      </div>
    </div>
  );
};
