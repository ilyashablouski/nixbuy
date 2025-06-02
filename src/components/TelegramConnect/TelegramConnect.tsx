//Todo: remove this component if not needed

import { useState } from 'react';
import { toast } from 'react-toastify';

import { getServerToken } from '@/api';
import { API_PATHS } from '@/api/API_PATHS';
import { CustomButton } from '@/components/CustomButton';
import { RESPONSE_MESSAGES } from '@/constants/RESPONSE_MESSAGES';
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import { authedUser, setUser } from '@/store/slices/user/userSlice';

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

interface TelegramConnectProps {
  onConnect?: () => void;
  onClose?: () => void;
}

export const TelegramConnect = ({ onConnect, onClose }: TelegramConnectProps) => {
  const [isConnecting, setIsConnecting] = useState(false);
  const dispatch = useAppDispatch();
  const user = useAppSelector(authedUser);

  const connectTelegram = () => {
    if (typeof window === 'undefined') return;

    setIsConnecting(true);

    const oldScript = document.querySelector('script[data-telegram-login]');
    if (oldScript) {
      oldScript.remove();
    }

    (window as any).TelegramConnectWidget = {
      dataOnauth: async (userData: ITelegramUserData) => {
        console.log('TelegramConnectWidget', userData);
        try {
          const {
            data: { accessToken },
          } = await getServerToken();

          const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}${API_PATHS.telegram.verify}`, {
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

            if (onConnect) {
              onConnect();
            }

            if (onClose) {
              onClose();
            }
          } else {
            toast.error(data.message || 'Ошибка подключения Telegram');
          }
        } catch (error) {
          toast.error('Ошибка подключения к серверу');
          console.error(error);
        } finally {
          setIsConnecting(false);
          const script = document.querySelector('script[data-telegram-login]');
          if (script) {
            script.remove();
          }
        }
      },
    };

    const script = document.createElement('script');
    script.src = 'https://telegram.org/js/telegram-widget.js?22';
    script.async = true;
    script.setAttribute('data-telegram-login', 'auth_nixbuy_bot'); // замените на ваш бот
    script.setAttribute('data-size', 'large');
    script.setAttribute('data-onauth', 'TelegramConnectWidget.dataOnauth(user)');
    script.setAttribute('data-request-access', 'write');

    document.body.appendChild(script);

    setTimeout(() => {
      if (isConnecting) {
        setIsConnecting(false);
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

      const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}${API_PATHS.telegram.disconnect}`, {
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

        if (onClose) {
          onClose();
        }
      } else {
        toast.error(data.message || 'Ошибка отключения Telegram');
      }
    } catch (error) {
      toast.error(RESPONSE_MESSAGES.unknownError);
      console.error(error);
    }
  };

  if (user?.telegramId) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <TelegramIcon />
          <span>Telegram подключен</span>
        </div>
        <div style={{ fontSize: '12px', padding: '4px 8px' }}>
          <CustomButton theme="outline2" onClick={disconnectTelegram}>
            Отключить
          </CustomButton>
        </div>
      </div>
    );
  }

  return (
    <CustomButton theme="tertiary" onClick={connectTelegram} isDisabled={isConnecting}>
      <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <TelegramIcon />
        {isConnecting ? 'Подключение...' : 'Подключить Telegram'}
      </span>
    </CustomButton>
  );
};
