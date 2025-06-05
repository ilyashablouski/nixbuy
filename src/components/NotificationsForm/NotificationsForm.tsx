import Link from 'next/link';
import { FC } from 'react';

import { CustomButton } from '../CustomButton';
import styles from './NotificationsForm.module.scss';
import { CustomSwitch } from '../CustomSwitch';
import CircularSpinner from '@/components/CircularSpinner';
import { useTelegramNotifications } from '@/components/NotificationsForm/hooks/useTelegramNotifications';

import CloseIcon from '@/assets/icons/CloseIcon.svg';
import LogoIcon from '@/assets/icons/LogoIcon.svg';
import TelegramIcon from '@/assets/icons/socials/TelegramIcon.svg';

type NotificationFormProps = {
  onClose: (isClosed: boolean) => void;
};

export const NotificationsForm: FC<NotificationFormProps> = ({ onClose }) => {
  const { user, isTGWidgetConnecting, loadTelegramWidget, toggleNotifications, disconnectTelegram } =
    useTelegramNotifications(() => onClose(false));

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
        <CustomButton theme={'imageOutline'} className={styles.telegramIcon}>
          <TelegramIcon />
        </CustomButton>
        <div className={styles.form__wrapper}>
          <h4 className={styles.form__title}>Telegram</h4>

          <p className={styles.name}>
            {user?.telegramId ? (
              <>
                <span>@{user?.telegramUsername} Подключен</span>
                <span className={styles.name__text} onClick={disconnectTelegram}>
                  Отключить
                </span>
              </>
            ) : (
              <>
                <span>Не подключен</span>
                <span
                  className={styles.name__text}
                  onClick={loadTelegramWidget}
                  style={{ cursor: 'pointer' }}
                >
                  Подключить
                </span>
              </>
            )}
          </p>

          <p className={styles.form__inf}>Уведомления присылает телеграм-бот Nixbuy</p>
        </div>

        {user?.telegramId && (
          <div className={styles.switch}>
            <CustomSwitch
              initialChecked={user?.isTelegramNotificationsEnabled || false}
              onChange={toggleNotifications}
            />
          </div>
        )}
      </div>

      {!user?.telegramId && (
        <div
          id="telegram-login-widget"
          style={{ textAlign: 'center', marginTop: '24px', minHeight: '50px' }}
        >
          {isTGWidgetConnecting && <CircularSpinner width={25} height={25} />}
        </div>
      )}
    </form>
  );
};
