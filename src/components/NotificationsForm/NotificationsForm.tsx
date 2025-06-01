import Link from 'next/link';
import { FC, useEffect, useState } from 'react';
import { toast } from 'react-toastify';

import styles from './NotificationsForm.module.scss';
import { getServerToken } from '@/api';
import { CustomButton } from '@/components/CustomButton';
import { RESPONSE_MESSAGES } from '@/constants/RESPONSE_MESSAGES';
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import { authedUser, setUser } from '@/store/slices/user/userSlice';

import CloseIcon from '@/assets/icons/CloseIcon.svg';
import LogoIcon from '@/assets/icons/LogoIcon.svg';
import TelegramIcon from '@/assets/icons/socials/TelegramIcon.svg';

interface ITelegramUserData {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
  auth_date: number;
  hash: string;
}

interface NotificationsFormProps {
  onClose: () => void;
}

// Глобальная функция для Telegram callback
declare global {
  interface Window {
    telegramLoginCallback?: (user: ITelegramUserData) => void;
  }
}

export const NotificationsForm: FC<NotificationsFormProps> = ({ onClose }) => {
  const [isConnecting, setIsConnecting] = useState(false);
  const [widgetLoaded, setWidgetLoaded] = useState(false);
  const dispatch = useAppDispatch();
  const user = useAppSelector(authedUser);

  useEffect(() => {
    const cleanup = () => {
      const existingScripts = document.querySelectorAll('script[data-telegram-login]');
      existingScripts.forEach((script) => script.remove());

      if (window.telegramLoginCallback) {
        delete window.telegramLoginCallback;
      }

      const widgetContainer = document.getElementById('telegram-login-widget');
      if (widgetContainer) {
        widgetContainer.innerHTML = '';
      }
    };

    cleanup();

    if (!user?.telegramId) {
      const timeoutId = setTimeout(() => {
        loadTelegramWidget();
      }, 200);

      return () => {
        clearTimeout(timeoutId);
        cleanup();
      };
    }

    return cleanup;
  }, [user?.telegramId]);

  const loadTelegramWidget = () => {
    if (typeof window === 'undefined' || widgetLoaded) return;

    console.log('Loading Telegram widget...');
    setIsConnecting(true);

    window.telegramLoginCallback = async (userData: ITelegramUserData) => {
      console.log('Telegram auth callback triggered:', userData);

      try {
        const {
          data: { accessToken },
        } = await getServerToken();

        console.log('Sending verification request to backend...');

        const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/v1/api/telegram/verify`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify(userData),
          credentials: 'include',
        });

        const data = await res.json();
        console.log('Backend response:', data);

        if (data.ok) {
          if (!user) {
            toast.error('Ошибка: данные пользователя не найдены');
            return;
          }

          const updatedUser = {
            ...user,
            telegramId: userData.id.toString(),
            isTelegramNotificationsEnabled: true,
          };

          dispatch(setUser(updatedUser));
          toast.success('Telegram успешно подключен!');
          onClose();
        } else {
          console.error('Backend verification failed:', data);
          toast.error(data.message || 'Ошибка подключения Telegram');
        }
      } catch (error) {
        console.error('Telegram connection error:', error);
        toast.error('Ошибка подключения к серверу');
      } finally {
        setIsConnecting(false);
      }
    };

    const script = document.createElement('script');
    script.src = 'https://telegram.org/js/telegram-widget.js?22';
    script.async = true;

    const botName = process.env.NEXT_PUBLIC_TELEGRAM_BOT_NAME || 'auth_nixbuy_bot';
    console.log('Using bot name:', botName);

    script.setAttribute('data-telegram-login', botName);
    script.setAttribute('data-size', 'large');
    script.setAttribute('data-onauth', 'telegramLoginCallback(user)');
    script.setAttribute('data-request-access', 'write');

    script.onload = () => {
      console.log('Telegram widget script loaded successfully');
      setIsConnecting(false);
      setWidgetLoaded(true);
    };

    script.onerror = (error) => {
      console.error('Failed to load Telegram widget script:', error);
      setIsConnecting(false);
      toast.error('Ошибка загрузки виджета Telegram');
    };

    const widgetContainer = document.getElementById('telegram-login-widget');
    if (widgetContainer) {
      widgetContainer.appendChild(script);
    } else {
      document.body.appendChild(script);
    }

    // Таймаут для случая, если виджет не загрузится
    setTimeout(() => {
      if (isConnecting) {
        console.warn('Telegram widget loading timeout');
        setIsConnecting(false);
        toast.error('Превышено время ожидания загрузки виджета');
      }
    }, 30000); // 30 секунд
  };

  const disconnectTelegram = async () => {
    try {
      const {
        data: { accessToken },
      } = await getServerToken();

      const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/v1/api/telegram/disconnect`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        credentials: 'include',
      });

      const data = await res.json();

      if (data.ok) {
        if (!user) {
          toast.error('Ошибка: данные пользователя не найдены');
          return;
        }

        const updatedUser = {
          ...user,
          telegramId: null,
          isTelegramNotificationsEnabled: false,
        };

        dispatch(setUser(updatedUser));
        toast.success('Telegram отключен');
        onClose();
      } else {
        toast.error(data.message || 'Ошибка отключения Telegram');
      }
    } catch (error) {
      toast.error(RESPONSE_MESSAGES.unknownError);
      console.error(error);
    }
  };

  const toggleNotifications = async () => {
    try {
      const {
        data: { accessToken },
      } = await getServerToken();

      const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/v1/api/telegram/notifications/toggle`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        credentials: 'include',
      });

      const data = await res.json();

      if (data.ok) {
        if (!user) {
          toast.error('Ошибка: данные пользователя не найдены');
          return;
        }

        const updatedUser = {
          ...user,
          isTelegramNotificationsEnabled: data.isTelegramNotificationsEnabled,
        };

        dispatch(setUser(updatedUser));
        toast.success(RESPONSE_MESSAGES.telegramNotificationsStatusSuccess);
      } else {
        toast.error(data.message || RESPONSE_MESSAGES.telegramNotLinkedOrUserNotFound);
      }
    } catch (error) {
      toast.error(RESPONSE_MESSAGES.unknownError);
      console.error(error);
    }
  };

  return (
    <form className={styles.form}>
      <Link href="/" className={styles.logoLink}>
        <LogoIcon className={styles.logo} />
      </Link>
      <CustomButton theme={'imageOutline'} onClick={onClose} className={styles.close_icon}>
        <CloseIcon />
      </CustomButton>

      <h3 className={styles.title}>Уведомления</h3>

      <div className={styles.block}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
          <span>🔔</span>
          <span>Будем уведомлять о новых сообщениях</span>
        </div>
      </div>

      <div className={styles.form__footer}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <TelegramIcon />
          <div style={{ flex: 1 }}>
            <div className={styles.form__title}>Telegram</div>
            <div className={styles.name}>
              {user?.telegramId ? (
                <>
                  Подключен{' '}
                  <span onClick={disconnectTelegram} style={{ cursor: 'pointer' }}>
                    Отключить
                  </span>
                </>
              ) : (
                <>
                  Не подключен{' '}
                  <span onClick={loadTelegramWidget} style={{ cursor: 'pointer' }}>
                    Подключить
                  </span>
                </>
              )}
            </div>
            <div className={styles.form__inf}>Уведомления присылает телеграм-бот Nixbuy</div>
          </div>
          {user?.telegramId && (
            <label style={{ cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={user.isTelegramNotificationsEnabled}
                onChange={toggleNotifications}
                style={{ display: 'none' }}
              />
              <div
                style={{
                  width: '44px',
                  height: '24px',
                  borderRadius: '12px',
                  backgroundColor: user.isTelegramNotificationsEnabled ? '#4CAF50' : '#ccc',
                  position: 'relative',
                  transition: 'background-color 0.3s',
                }}
              >
                <div
                  style={{
                    width: '20px',
                    height: '20px',
                    borderRadius: '50%',
                    backgroundColor: 'white',
                    position: 'absolute',
                    top: '2px',
                    left: user.isTelegramNotificationsEnabled ? '22px' : '2px',
                    transition: 'left 0.3s',
                  }}
                />
              </div>
            </label>
          )}
        </div>
      </div>

      {!user?.telegramId && (
        <div
          id="telegram-login-widget"
          style={{ textAlign: 'center', marginTop: '24px', minHeight: '50px' }}
        >
          {isConnecting ? (
            <div>Загрузка виджета Telegram...</div>
          ) : !widgetLoaded ? (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <CustomButton theme="tertiary" onClick={loadTelegramWidget}>
                  <TelegramIcon />
                  Подключить через Telegram
                </CustomButton>
              </div>
            </div>
          ) : null}
        </div>
      )}

      <div style={{ marginTop: '24px', textAlign: 'center' }}>
        <CustomButton theme="outline2" onClick={onClose}>
          Отмена
        </CustomButton>
      </div>
    </form>
  );
};
