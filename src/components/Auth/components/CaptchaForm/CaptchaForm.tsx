'use client';

import classNames from 'classnames';
import { ChangeEvent, FC, useEffect, useState } from 'react';
import Turnstile, { useTurnstile } from 'react-turnstile';

import styles from './CaptchaForm.module.scss';
import CircularSpinner from '@/components/CircularSpinner';
import { CustomCheckbox } from '@/components/CustomCheckbox';
import { CustomParagraph } from '@/components/CustomParagraph';

import CloudflareLogoIcon from '@/assets/icons/CloudflareLogo.svg';

interface IProps {
  value: boolean;
  id?: string;
  name?: string;
  isError?: boolean;
  errorText?: string;
  className?: string;
  isDisabled?: boolean;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
}

// const cloudflareKey = process.env.NEXT_PUBLIC_CLOUDFLARE_CLIENT_TEST ?? '';

export const CaptchaForm: FC<IProps> = ({
  value,
  id,
  name,
  onChange,
  isError,
  isDisabled,
  errorText,
  className,
}: IProps) => {
  const [isVerifying, setIsVerifying] = useState(false);
  const [isTurnstileReady, setIsTurnstileReady] = useState(false);
  const [widgetId, setWidgetId] = useState<string | null>(null);
  const turnstile = useTurnstile();

  // Проверяем, инициализирован ли Turnstile
  useEffect(() => {
    if (turnstile) {
      setIsTurnstileReady(true);
    }
  }, [turnstile]);

  const handleCheckboxClick = () => {
    if (!value && !isVerifying && isTurnstileReady) {
      setIsVerifying(true);

      // Программно запускаем проверку Turnstile
      if (widgetId) {
        try {
          turnstile.execute(widgetId);
        } catch (error) {
          console.error('Failed to execute Turnstile:', error);
          setIsVerifying(false);
        }
      } else {
        // Если widgetId еще не получен, просто запускаем execute без параметров
        try {
          turnstile.execute();
        } catch (error) {
          console.error('Failed to execute Turnstile:', error);
          setIsVerifying(false);
        }
      }
    }
  };

  const handleTurnstileVerify = (token: string) => {
    console.log('Token: ', token);
    setIsVerifying(false);

    // Отправляем событие в formik для обновления значения чекбокса
    const captchaEvent = {
      target: {
        name,
        type: 'checkbox',
        checked: true,
      },
    } as ChangeEvent<HTMLInputElement>;
    onChange(captchaEvent);

    // Если нужно сохранить токен для отправки на сервер
    // const tokenEvent = {
    //   target: {
    //     name: 'captchaToken',
    //     value: token,
    //   },
    // } as ChangeEvent<HTMLInputElement>;
    // onChange(tokenEvent);
  };

  const handleTurnstileError = () => {
    setIsVerifying(false);
    console.error('Turnstile verification failed');
  };

  const handleTurnstileLoad = (id: string) => {
    console.log('Turnstile loaded with ID:', id);
    setWidgetId(id);
  };

  return (
    <div className={classNames(styles.root, className)}>
      <div className={classNames(styles.wrapper, { [styles.error]: isError })}>
        <div className={styles.checkboxContainer} onClick={handleCheckboxClick}>
          {!isTurnstileReady ? (
            <CircularSpinner width={24} height={24} />
          ) : (
            <>
              {isVerifying ? (
                <CircularSpinner width={24} height={24} />
              ) : (
                <CustomCheckbox
                  id={id}
                  name={name}
                  checked={value}
                  onChange={onChange}
                  isDisabled={isDisabled || isVerifying}
                >
                  Verify you are human
                </CustomCheckbox>
              )}
            </>
          )}
        </div>

        {/*Hidden turnstile for manual init*/}
        <Turnstile
          sitekey="1x00000000000000000000AA"
          onVerify={handleTurnstileVerify}
          onError={handleTurnstileError}
          onLoad={handleTurnstileLoad}
          refreshExpired="auto"
          execution="execute"
          size="invisible"
          style={{ position: 'absolute', visibility: 'hidden', pointerEvents: 'none' }}
        />

        <div className={styles.wrapperIcon}>
          <CloudflareLogoIcon />
          <CustomParagraph as="b7" className={styles.colorWhite}>
            Privacy • Terms
          </CustomParagraph>
        </div>
      </div>
      {errorText && <div className={styles.errorText}>{errorText}</div>}
    </div>
  );
};
