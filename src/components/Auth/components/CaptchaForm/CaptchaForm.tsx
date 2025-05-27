'use client';

import classNames from 'classnames';
import { ChangeEvent, FC, useEffect, useRef, useState } from 'react';
import { toast } from 'react-toastify';
import Turnstile, { useTurnstile } from 'react-turnstile';

import styles from './CaptchaForm.module.scss';
import CircularSpinner from '@/components/CircularSpinner';
import { CustomCheckbox } from '@/components/CustomCheckbox';
import { CustomLink } from '@/components/CustomLink';
import { CustomParagraph } from '@/components/CustomParagraph';
import { RESPONSE_MESSAGES } from '@/constants/RESPONSE_MESSAGES';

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

const cloudflareKey =
  process.env.NODE_ENV === 'development'
    ? (process.env.NEXT_PUBLIC_CLOUDFLARE_CLIENT_TEST ?? '')
    : (process.env.NEXT_PUBLIC_CLOUDFLARE_CLIENT ?? '');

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
  const [showTurnstile, setShowTurnstile] = useState(true);
  const turnstile = useTurnstile();
  const turnstileRef = useRef<any>(null);

  useEffect(() => {
    if (turnstile) {
      setIsTurnstileReady(true);
    }
  }, [turnstile]);

  useEffect(() => {
    if (!value && !isVerifying) {
      setShowTurnstile(true);
    }
  }, [value, isVerifying]);

  const handleCheckboxClick = () => {
    if (!value && !isVerifying && isTurnstileReady) {
      setIsVerifying(true);

      if (!showTurnstile) {
        setShowTurnstile(true);

        setTimeout(() => {
          executeVerification();
        }, 100);
      } else {
        executeVerification();
      }
    }
  };

  const executeVerification = () => {
    if (widgetId) {
      try {
        turnstile.execute(widgetId);
      } catch (error) {
        console.error('Failed to execute Turnstile:', error);
        setIsVerifying(false);

        // If error try reset Turnstile
        if (turnstile.reset && widgetId) {
          turnstile.reset(widgetId);
        }
      }
    } else {
      try {
        turnstile.execute();
      } catch (error) {
        console.error('Failed to execute Turnstile:', error);
        setIsVerifying(false);
      }
    }
  };

  const handleTurnstileVerify = (token: string) => {
    console.log('Token: ', token);
    setIsVerifying(false);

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

    setTimeout(() => {
      setShowTurnstile(false);
    }, 1700);
  };

  const handleTurnstileError = () => {
    setIsVerifying(false);
    toast.error(RESPONSE_MESSAGES.cloudflareVerificationError);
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

        {showTurnstile && (
          <Turnstile
            userRef={turnstileRef}
            sitekey={cloudflareKey}
            onVerify={handleTurnstileVerify}
            onError={handleTurnstileError}
            onLoad={handleTurnstileLoad}
            refreshExpired="auto"
            execution="execute"
            appearance="interaction-only"
            size="flexible"
            className={styles.Turnstile}
          />
        )}

        <div className={styles.wrapperIcon}>
          <CloudflareLogoIcon />
          <CustomParagraph as="b7" className={styles.colorWhite}>
            <CustomLink
              href="https://www.cloudflare.com/ru-ru/privacypolicy"
              target="_blank"
              className={styles.legalLink}
            >
              Privacy
            </CustomLink>
            &nbsp;•&nbsp;
            <CustomLink
              href="https://www.cloudflare.com/ru-ru/website-terms"
              target="_blank"
              className={styles.legalLink}
            >
              Terms
            </CustomLink>
          </CustomParagraph>
        </div>
      </div>
      {errorText && <div className={styles.errorText}>{errorText}</div>}
    </div>
  );
};
