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

export const NotificationsForm: FC<NotificationsFormProps> = ({ onClose }) => {
  const [isConnecting, setIsConnecting] = useState(false);
  const dispatch = useAppDispatch();
  const user = useAppSelector(authedUser);

  useEffect(() => {
    const existingScripts = document.querySelectorAll('script[data-telegram-login]');
    existingScripts.forEach((script) => script.remove());

    if (!user?.telegramId) {
      const timeoutId = setTimeout(() => {
        loadTelegramWidget();
      }, 100);

      return () => {
        clearTimeout(timeoutId);
      };
    }

    return () => {
      const scripts = document.querySelectorAll('script[data-telegram-login]');
      scripts.forEach((script) => script.remove());

      Object.keys(window).forEach((key) => {
        if (key.startsWith('telegramCallback_')) {
          delete (window as any)[key];
        }
      });
    };
  }, [user?.telegramId]);

  const loadTelegramWidget = () => {
    if (typeof window === 'undefined') return;

    setIsConnecting(true);

    const oldScript = document.querySelector('script[data-telegram-login]');
    if (oldScript) {
      oldScript.remove();
    }

    const callbackName = `telegramCallback_${Date.now()}`;

    (window as any)[callbackName] = async (userData: ITelegramUserData) => {
      console.log('Telegram auth data:', userData);
      try {
        const {
          data: { accessToken },
        } = await getServerToken();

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
          toast.error(data.message || 'Ошибка подключения Telegram');
        }
      } catch (error) {
        toast.error('Ошибка подключения к серверу');
        console.error(error);
      } finally {
        setIsConnecting(false);
        delete (window as any)[callbackName];
        const script = document.querySelector('script[data-telegram-login]');
        if (script) {
          script.remove();
        }
      }
    };

    const script = document.createElement('script');
    script.src = 'https://telegram.org/js/telegram-widget.js?22';
    script.async = true;
    script.setAttribute(
      'data-telegram-login',
      process.env.NEXT_PUBLIC_TELEGRAM_BOT_NAME || 'auth_nixbuy_bot',
    );
    script.setAttribute('data-size', 'large');
    script.setAttribute('data-onauth', callbackName);
    script.setAttribute('data-request-access', 'write');

    script.onload = () => {
      setIsConnecting(false);
    };

    script.onerror = () => {
      setIsConnecting(false);
      toast.error('Ошибка загрузки виджета Telegram');
    };

    const widgetContainer = document.getElementById('telegram-login-widget');
    if (widgetContainer) {
      widgetContainer.innerHTML = '';
      widgetContainer.appendChild(script);
    } else {
      document.body.appendChild(script);
    }

    setTimeout(() => {
      if (isConnecting) {
        setIsConnecting(false);
        delete (window as any)[callbackName];
        const script = document.querySelector('script[data-telegram-login]');
        if (script) {
          script.remove();
        }
      }
    }, 60000); // 1 минута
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
          {isConnecting && <div>Загрузка виджета Telegram...</div>}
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
