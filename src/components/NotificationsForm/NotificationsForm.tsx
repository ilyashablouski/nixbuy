import { AxiosError } from 'axios';
import Link from 'next/link';
import { FC, useState } from 'react';
import { toast } from 'react-toastify';

import { CustomButton } from '../CustomButton';
import styles from './notifications.module.scss';
import { TelegramLoginWidget } from '../Auth/components/TelegramAuth';
import { CustomSwitch } from '../CustomSwitch';
import { getServerToken, updateTelegramNotificationsReq } from '@/api';
import { RESPONSE_MESSAGES } from '@/constants/RESPONSE_MESSAGES';
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import { authedUser, updateTelegramSettings, updateTelegramUserData } from '@/store/slices/user/userSlice';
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
  const [isConnecting, setIsConnecting] = useState(false);

  const isTelegramConnected = !!(user?.telegramId && user?.telegramUsername);
  const telegramDisplayName = user?.telegramUsername
    ? `@${user.telegramUsername}`
    : user?.telegramFirstName
      ? `${user.telegramFirstName}${user?.telegramLastName ? ` ${user.telegramLastName}` : ''}`
      : 'Не подключен';

  const handleToggle = async () => {
    if (!isTelegramConnected) {
      toast.error('Сначала подключите Telegram аккаунт');
      return;
    }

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

  const handleTelegramAuth = (telegramUser: any) => {
    dispatch(
      updateTelegramUserData({
        telegramId: telegramUser.id,
        telegramUsername: telegramUser.username,
        telegramFirstName: telegramUser.first_name,
        telegramLastName: telegramUser.last_name,
        telegramPhotoUrl: telegramUser.photo_url,
      }),
    );
    setIsConnecting(false);
  };

  const handleTelegramError = (error: string) => {
    console.error('Telegram connection error:', error);
    setIsConnecting(false);
  };

  const handleDisconnectTelegram = async () => {
    try {
      const {
        data: { accessToken },
      } = await getServerToken();

      const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/v1/api/telegram/disconnect`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      const data = await response.json();

      if (data.ok) {
        dispatch(
          updateTelegramUserData({
            telegramId: undefined,
            telegramUsername: undefined,
            telegramFirstName: undefined,
            telegramLastName: undefined,
            telegramPhotoUrl: undefined,
          }),
        );

        dispatch(updateTelegramSettings(false));

        toast.success('Telegram аккаунт отключен');
      } else {
        throw new Error(data.message || 'Ошибка отключения');
      }
    } catch (error) {
      console.error('Disconnect error:', error);
      toast.error('Ошибка при отключении Telegram аккаунта');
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
            {telegramDisplayName}
            {isTelegramConnected ? (
              <span onClick={handleDisconnectTelegram} style={{ color: '#ff6b6b' }}>
                Отключить
              </span>
            ) : (
              <span onClick={() => setIsConnecting(true)}>Подключить</span>
            )}
          </p>

          <p className={styles.form__inf}>Уведомления присылает телеграм-бот Nixbuy</p>
        </div>

        <div className={styles.switch}>
          <CustomSwitch
            initialChecked={user?.isTelegramNotificationsEnabled || false}
            onChange={handleToggle}
            disabled={!isTelegramConnected}
          />
        </div>
      </div>

      {isConnecting && !isTelegramConnected && (
        <div style={{ marginTop: '20px', textAlign: 'center' }}>
          <p style={{ color: '#fff', marginBottom: '10px' }}>
            Нажмите кнопку ниже для подключения Telegram:
          </p>
          <TelegramLoginWidget
            botName={process.env.NEXT_PUBLIC_TELEGRAM_BOT_NAME || 'auth_nixbuy_bot'}
            buttonSize="large"
            requestAccess={true}
            usePic={true}
            onAuth={handleTelegramAuth}
            onError={handleTelegramError}
          />
          <div style={{ marginTop: '10px' }}>
            <CustomButton theme="outline2" onClick={() => setIsConnecting(false)}>
              Отмена
            </CustomButton>
          </div>
        </div>
      )}
    </form>
  );
};
