'use client';

import classNames from 'classnames';
import { ChangeEvent, FC, useState, useRef, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';

import styles from './CaptchaForm.module.scss';
import { useAppSelector } from '@/store/hooks/hooks';
import { currentAuthPath } from '@/store/slices/auth/authSlice';

interface IProps {
  name: string;
  isError?: boolean;
  errorText?: string;
  className?: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
}

const smartCaptchaSiteKey = process.env.NEXT_PUBLIC_SMARTCAPTCHA_SITE_KEY || 'ysc1_N0_12345678901234567890123456789012_fake_test_key_for_tests';

// Расширение типов для window.smartCaptcha
declare global {
  interface Window {
    smartCaptcha: {
      render: (container: HTMLElement | string, params: {
        sitekey: string;
        callback?: (token: string) => void;
        hl?: string;
        test?: boolean;
        webview?: boolean;
        invisible?: boolean;
        shieldPosition?: string;
        hideShield?: boolean;
      }) => string;
      getResponse: (widgetId?: string) => string;
      execute: (widgetId?: string) => void;
      reset: (widgetId?: string) => void;
      destroy: (widgetId?: string) => void;
    };
  }
}

// Компонент скелетона для капчи
const CaptchaSkeleton: FC = () => {
  return (
    <div className={styles.captchaSkeleton}>
      <div className={styles.checkboxSkeleton}></div>
      <div className={styles.textSkeleton}></div>
    </div>
  );
};

// Отдельный компонент для SmartCaptcha чтобы контролировать его жизненный цикл
const SmartCaptchaWrapper: FC<{
  onLoad: () => void;
  onVerify: (token: string) => void;
  onError: (error: string) => void;
  visible: boolean;
  authPath: string;
}> = ({ onLoad, onVerify, onError, visible, authPath }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const [isRendered, setIsRendered] = useState(false);

  // Мемоизируем callback функции
  const onLoadRef = useRef(onLoad);
  const onVerifyRef = useRef(onVerify);
  const onErrorRef = useRef(onError);

  useEffect(() => {
    onLoadRef.current = onLoad;
    onVerifyRef.current = onVerify;
    onErrorRef.current = onError;
  });

  // Сбрасываем состояние рендера при смене authPath
  useEffect(() => {
    setIsRendered(false);
  }, [authPath]);

  useEffect(() => {
    console.log('SmartCaptchaWrapper effect:', { authPath, visible, isRendered });

    if (!visible || isRendered) {
      return;
    }

    // Ожидаем загрузки скрипта SmartCaptcha
    const renderCaptcha = () => {
      if (typeof window === 'undefined' || !window.smartCaptcha || !containerRef.current) {
        setTimeout(renderCaptcha, 100);
        return;
      }

      try {
        console.log('Rendering SmartCaptcha for:', authPath);

        // Очищаем контейнер
        containerRef.current.innerHTML = '';

        const id = window.smartCaptcha.render(containerRef.current, {
          sitekey: smartCaptchaSiteKey,
          hl: 'ru',
          // test: true, // Убираем для продакшена
          callback: (token: string) => {
            console.log('SmartCaptcha verified for:', authPath, token);
            onVerifyRef.current(token);
          }
        });

        widgetIdRef.current = id;
        setIsRendered(true);
        onLoadRef.current();
      } catch (error) {
        console.error('Error rendering SmartCaptcha:', error);
        onErrorRef.current('Failed to render captcha');
      }
    };

    const timer = setTimeout(renderCaptcha, 100);

    return () => {
      clearTimeout(timer);
    };
  }, [visible, authPath, isRendered]);

  // Отдельный эффект для очистки при размонтировании
  useEffect(() => {
    return () => {
      console.log('SmartCaptchaWrapper unmounting for:', authPath);
      if (widgetIdRef.current && typeof window !== 'undefined' && window.smartCaptcha) {
        try {
          window.smartCaptcha.destroy(widgetIdRef.current);
        } catch (error) {
          console.log('Error destroying SmartCaptcha on unmount:', error);
        }
      }
    };
  }, []);

  if (!visible) {
    console.log('SmartCaptchaWrapper not visible for:', authPath);
    return null;
  }

  console.log('Rendering SmartCaptcha container for:', authPath);

  return (
    <div
      ref={containerRef}
      className={styles.smartCaptcha}
      id={`smart-captcha-${authPath}`}
    />
  );
};

SmartCaptchaWrapper.displayName = 'SmartCaptchaWrapper';

export const CaptchaForm: FC<IProps> = ({ name, onChange, errorText, className }) => {
  const authPath = useAppSelector(currentAuthPath);
  const [isCaptchaLoading, setIsCaptchaLoading] = useState(true);
  const [isVisible, setIsVisible] = useState(false);
  const [captchaKey, setCaptchaKey] = useState(0);

  useEffect(() => {
    console.log('CaptchaForm mounted for authPath:', authPath);
    setIsCaptchaLoading(true);
    setIsVisible(false);

    // Принудительно пересоздаем весь компонент капчи
    setCaptchaKey(prev => prev + 1);

    // Принудительная очистка всех SmartCaptcha виджетов
    if (typeof window !== 'undefined' && window.smartCaptcha) {
      try {
        console.log('Cleaning SmartCaptcha widgets for authPath:', authPath);
        const widgets = document.querySelectorAll('[id^="smart-captcha"]');
        widgets.forEach(widget => {
          try {
            const widgetId = widget.getAttribute('id');
            if (widgetId) {
              window.smartCaptcha.destroy();
            }
          } catch (e) {
            console.log('Error removing SmartCaptcha widget:', e);
          }
        });
      } catch (error) {
        console.log('Error cleaning SmartCaptcha widgets:', error);
      }
    }

    // Небольшая задержка перед показом капчи
    const timer = setTimeout(() => {
      console.log('Setting visible to true for authPath:', authPath);
      setIsVisible(true);
    }, 200);

    return () => {
      console.log('CaptchaForm unmounted for authPath:', authPath);
      clearTimeout(timer);
    };
  }, [authPath]);

  const handleSmartCaptchaVerify = useCallback((token: string) => {
    const tokenEvent = {
      target: {
        name: 'captchaToken',
        value: token,
      },
    } as ChangeEvent<HTMLInputElement>;
    onChange(tokenEvent);

    const captchaEvent = {
      target: {
        name,
        type: 'checkbox',
        checked: true,
      },
    } as ChangeEvent<HTMLInputElement>;
    onChange(captchaEvent);
  }, [name, onChange]);

  const handleSmartCaptchaError = useCallback((error: string) => {
    toast.error('Ошибка проверки капчи. Попробуйте еще раз.');
    console.error('SmartCaptcha verification failed:', error);
  }, []);

  const handleCaptchaLoad = useCallback(() => {
    console.log('SmartCaptcha loaded for authPath:', authPath, 'captchaKey:', captchaKey);
    setTimeout(() => {
      setIsCaptchaLoading(false);
    }, 100);
  }, [authPath, captchaKey]);

  return (
    <div className={classNames(styles.root, className)}>
      <div className={styles.captchaContainer}>
        {isCaptchaLoading && <CaptchaSkeleton />}
        <div className={classNames(styles.captchaWrapper, { [styles.hidden]: isCaptchaLoading })}>
          <SmartCaptchaWrapper
            key={`captcha-${authPath}-${captchaKey}`}
            authPath={authPath}
            visible={isVisible}
            onLoad={handleCaptchaLoad}
            onVerify={handleSmartCaptchaVerify}
            onError={handleSmartCaptchaError}
          />
        </div>
      </div>
      {errorText && <div className={styles.errorText}>{errorText}</div>}
    </div>
  );
};
