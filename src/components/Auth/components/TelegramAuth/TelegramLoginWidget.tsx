import React, { useEffect, useRef } from 'react';
import { toast } from 'react-toastify';

import { getServerToken, updateTelegramNotificationsReq } from '@/api';
import { API_PATHS } from '@/api/API_PATHS';
import { useAppDispatch } from '@/store/hooks/hooks';
import { updateTelegramSettings } from '@/store/slices/user/userSlice';

interface ITelegramUser {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
  auth_date: number;
  hash: string;
}

interface ITelegramLoginWidgetProps {
  botName: string;
  buttonSize?: 'large' | 'medium' | 'small';
  cornerRadius?: number;
  requestAccess?: boolean;
  usePic?: boolean;
  onAuth?: (user: ITelegramUser) => void;
  onError?: (error: string) => void;
  className?: string;
}

declare global {
  interface Window {
    TelegramLoginWidget: {
      dataOnauth: (user: ITelegramUser) => void;
    };
  }
}

export const TelegramLoginWidget: React.FC<ITelegramLoginWidgetProps> = ({
  botName,
  buttonSize = 'large',
  cornerRadius,
  requestAccess = true,
  usePic = true,
  onAuth,
  onError,
  className,
}) => {
  const widgetRef = useRef<HTMLDivElement>(null);
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (widgetRef.current) {
      widgetRef.current.innerHTML = '';
    }

    const existingScript = document.querySelector('script[src*="telegram-widget"]');
    if (existingScript) {
      existingScript.remove();
    }

    const callbackName = `telegramCallback_${Date.now()}`;

    (window as any)[callbackName] = async (user: ITelegramUser) => {
      try {
        console.log('Telegram auth data:', user);

        const {
          data: { accessToken },
        } = await getServerToken();

        const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}${API_PATHS.telegram.verify}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            id: user.id,
            first_name: user.first_name,
            last_name: user.last_name,
            username: user.username,
            photo_url: user.photo_url,
            auth_date: user.auth_date,
            hash: user.hash,
          }),
        });

        const data = await response.json();

        if (data.ok) {
          const notificationResponse = await updateTelegramNotificationsReq(accessToken);
          dispatch(updateTelegramSettings(notificationResponse.data.isTelegramNotificationsEnabled));

          toast.success('Telegram аккаунт успешно привязан!');
          onAuth?.(user);
        } else {
          throw new Error(data.message || 'Ошибка верификации');
        }
      } catch (error) {
        console.error('Telegram auth error:', error);
        const errorMessage = error instanceof Error ? error.message : 'Ошибка авторизации через Telegram';
        toast.error(errorMessage);
        onError?.(errorMessage);
      }
    };

    const script = document.createElement('script');
    script.src = 'https://telegram.org/js/telegram-widget.js?22';
    script.async = true;
    script.setAttribute('data-telegram-login', botName);
    script.setAttribute('data-size', buttonSize);
    script.setAttribute('data-onauth', callbackName);
    script.setAttribute('data-request-access', requestAccess ? 'write' : 'read');
    script.setAttribute('data-userpic', usePic ? 'true' : 'false');

    if (cornerRadius !== undefined) {
      script.setAttribute('data-radius', cornerRadius.toString());
    }

    if (widgetRef.current) {
      widgetRef.current.appendChild(script);
    }

    return () => {
      delete (window as any)[callbackName];

      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
    };
  }, [botName, buttonSize, cornerRadius, requestAccess, usePic, onAuth, onError, dispatch]);

  return <div ref={widgetRef} className={className} />;
};
