import { AxiosError } from 'axios';
import Link from 'next/link';
import { FC } from 'react';
import { toast } from 'react-toastify';

import { CustomButton } from '../CustomButton';
import styles from './notifications.module.scss';
import { CustomSwitch } from '../CustomSwitch';
import { getServerToken, updateTelegramNotificationsReq } from '@/api';
import { RESPONSE_MESSAGES } from '@/constants/RESPONSE_MESSAGES';
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import { authedUser, updateTelegramSettings } from '@/store/slices/user/userSlice';
import { ErrorResponse } from '@/types/auth/auth';

import CloseIcon from '@/assets/icons/CloseIcon.svg';
import LogoIcon from '@/assets/icons/LogoIcon.svg';
import TelegramIcon from '@/assets/icons/socials/TelegramIcon.svg';

type NotificationFormProps = {
  onClose: (isClosed: boolean) => void;
};
export const NotificationForm: FC<NotificationFormProps> = ({ onClose }) => {
  const dispatch = useAppDispatch();
  const user = useAppSelector(authedUser);

  const handleToggle = async () => {
    try {
      const {
        data: { accessToken },
      } = await getServerToken();

      const response = await updateTelegramNotificationsReq(accessToken);

      dispatch(updateTelegramSettings(response.data.isTelegramNotificationsEnabled));
      toast.success(RESPONSE_MESSAGES.telegramNotificationsStatusSuccess);
    } catch (error: unknown) {
      const axiosError = error as AxiosError<ErrorResponse>;
      toast.error(axiosError?.response?.data.message || RESPONSE_MESSAGES.unknownError);
      console.error(RESPONSE_MESSAGES.unknownError, error);
    }
  };

  return (
    <form className={styles.form}>
      <Link href="/" className={styles.logoLink}>
        <LogoIcon className={styles.logo} />
      </Link>

      <CustomButton
        theme={'imageOutline'}
        onClick={() => {
          onClose(false);
        }}
        className={styles.close_icon}
      >
        <CloseIcon />
      </CustomButton>

      <h3 className={styles.title}>Уведомления</h3>
      <div className={styles.block}>🔔 Будем уведомлять о новых сообщениях</div>

      <div className={styles.form__footer}>
        <CustomButton theme={'imageOutline'} onClick={() => {}}>
          <TelegramIcon />
        </CustomButton>
        <div className={styles.form__wrapper}>
          <h4 className={styles.form__title}>Telegram</h4>

          <p className={styles.name}>
            @enigie
            <span>Изменить</span>
          </p>

          <p className={styles.form__inf}>Уведомления присылает телеграм-бот Nixbuy</p>
        </div>

        <div className={styles.switch}>
          <CustomSwitch
            initialChecked={user?.isTelegramNotificationsEnabled || false}
            onChange={handleToggle}
          />
        </div>
      </div>
    </form>
  );
};
