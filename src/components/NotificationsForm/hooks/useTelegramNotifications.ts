import { AxiosError } from 'axios';
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';

import { getServerToken, updateTelegramNotificationsReq } from '@/api';
import { API_PATHS } from '@/api/API_PATHS';
import { RESPONSE_MESSAGES } from '@/constants/RESPONSE_MESSAGES';
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import { authedUser, setUser, updateTelegramSettings } from '@/store/slices/user/userSlice';
import { ErrorResponse } from '@/types/auth/auth';

interface ITelegramUserData {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
  auth_date: number;
  hash: string;
}

export const useTelegramNotifications = (onClose: () => void) => {
  const [isConnecting, setIsConnecting] = useState(false);
  const dispatch = useAppDispatch();
  const user = useAppSelector(authedUser);

  useEffect(() => {
    console.log('NotificationsForm_Egor mounted, user telegram ID:', user?.telegramId);

    if (!user?.telegramId) {
      const timeoutId = setTimeout(() => {
        loadTelegramWidget();
      }, 300);

      return () => {
        clearTimeout(timeoutId);
      };
    }

    return () => {
      console.log('NotificationsForm_Egor unmounting, cleaning up...');
      try {
        const scripts = document.querySelectorAll('script[data-telegram-login]');
        scripts.forEach((script) => {
          if (script.parentNode) {
            script.parentNode.removeChild(script);
          }
        });
      } catch (error) {
        console.warn('Error removing scripts:', error);
      }

      if ((window as any).onTelegramAuth) {
        delete (window as any).onTelegramAuth;
      }
    };
  }, [user?.telegramId]);

  const loadTelegramWidget = () => {
    if (typeof window === 'undefined') return;

    console.log('Loading Telegram widget...');
    setIsConnecting(true);

    const oldScript = document.querySelector('script[data-telegram-login]');
    if (oldScript) {
      oldScript.remove();
    }

    (window as any).onTelegramAuth = async (userData: ITelegramUserData) => {
      console.log('Telegram auth callback triggered!', userData);
      try {
        const {
          data: { accessToken },
        } = await getServerToken();

        console.log('Got access token, sending to backend...');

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
          toast.error(data.message || 'Ошибка подключения Telegram');
        }
      } catch (error) {
        console.error('Error in Telegram auth:', error);
        toast.error('Ошибка подключения к серверу');
      } finally {
        setIsConnecting(false);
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
    script.setAttribute('data-onauth', 'onTelegramAuth(user)');
    script.setAttribute('data-request-access', 'write');

    console.log('Bot name:', process.env.NEXT_PUBLIC_TELEGRAM_BOT_NAME || 'auth_nixbuy_bot');

    script.onload = () => {
      console.log('Telegram widget script loaded successfully');
      setIsConnecting(false);
    };

    script.onerror = () => {
      console.error('Failed to load Telegram widget script');
      setIsConnecting(false);
      toast.error('Ошибка загрузки виджета Telegram');
    };

    const widgetContainer = document.getElementById('telegram-login-widget');
    if (widgetContainer) {
      widgetContainer.innerHTML = '';
      widgetContainer.appendChild(script);
      console.log('Script appended to widget container');
    } else {
      console.warn('Widget container not found, appending to body');
      document.body.appendChild(script);
    }

    setTimeout(() => {
      if (isConnecting) {
        console.log('Timeout reached, cleaning up...');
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

      const response = await updateTelegramNotificationsReq(accessToken);

      dispatch(updateTelegramSettings(response.data.isTelegramNotificationsEnabled));
      toast.success(RESPONSE_MESSAGES.telegramNotificationsStatusSuccess);
    } catch (error: unknown) {
      const axiosError = error as AxiosError<ErrorResponse>;
      toast.error(axiosError?.response?.data.message || RESPONSE_MESSAGES.unknownError);
      console.error(RESPONSE_MESSAGES.unknownError, error);
    }
  };

  return {
    user,
    loadTelegramWidget,
    disconnectTelegram,
    toggleNotifications,
  };
};
