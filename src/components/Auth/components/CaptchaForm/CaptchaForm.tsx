'use client';

import classNames from 'classnames';
import { ChangeEvent, FC, useState } from 'react';
import { toast } from 'react-toastify';
import Turnstile from 'react-turnstile';

import styles from './CaptchaForm.module.scss';
import CircularSpinner from '@/components/CircularSpinner';
import { RESPONSE_MESSAGES } from '@/constants/RESPONSE_MESSAGES';

interface IProps {
  name: string;
  isError?: boolean;
  errorText?: string;
  className?: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
}

const cloudflareKey =
  process.env.NODE_ENV === 'development'
    ? '3x00000000000000000000FF'
    : (process.env.NEXT_PUBLIC_CLOUDFLARE_CLIENT ?? '');

console.log('cloudflareKey: ', cloudflareKey);

export const CaptchaForm: FC<IProps> = ({ name, onChange, errorText, className }) => {
  const [isTurnstileLoading, setIsTurnstileLoading] = useState(true);

  const handleTurnstileVerify = (token: string) => {
    if (token === 'XXXX.DUMMY.TOKEN.XXXX') {
      console.log('Dummy token');
      token = '';
    }

    console.log('Not dummy token:', token);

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
  };

  const handleTurnstileError = () => {
    toast.error(RESPONSE_MESSAGES.cloudflareVerificationError);
    console.error('Turnstile verification failed');
  };

  return (
    <div className={classNames(styles.root, className)}>
      <div className={styles.captchaContainer}>
        {isTurnstileLoading && <CircularSpinner width={24} height={24} />}
        <Turnstile
          sitekey={cloudflareKey}
          appearance="always"
          refreshExpired="auto"
          size="flexible"
          retry="auto"
          retryInterval={5000}
          onLoad={(widgetId) => {
            setTimeout(() => {
              setIsTurnstileLoading(false);
            }, 1000);

            console.log('Turnstile loaded with ID:', widgetId);
          }}
          onVerify={handleTurnstileVerify}
          onError={handleTurnstileError}
          className={classNames(styles.Turnstile, { [styles.hidden]: isTurnstileLoading })}
        />
      </div>
      {errorText && <div className={styles.errorText}>{errorText}</div>}
    </div>
  );
};
