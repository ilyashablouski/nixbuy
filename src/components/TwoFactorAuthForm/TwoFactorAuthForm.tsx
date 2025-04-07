import { useFormik } from 'formik';
import Image from 'next/image';
import Link from 'next/link';
import { ChangeEvent, FC, useEffect, useState } from 'react';
import { toast } from 'react-toastify';

import { CustomButton } from '../CustomButton';
import { CustomInput } from '../CustomInput';
import styles from './TwoFactorAuthForm.module.scss';
import { getServerToken } from '@/api';
import { TWO_FACTOR_AUTHENTICATION_FORM_SCHEMES } from '@/components/Auth/constants/FORM_SCHEMES';
import { RESPONSE_MESSAGES } from '@/constants/RESPONSE_MESSAGES';

import CloseIcon from '@/assets/icons/CloseIcon.svg';
import LogoIcon from '@/assets/icons/LogoIcon.svg';

type TwoFactorAuthenticationFormProps = {
  type: 'confirm' | 'enable';
  onClose: (onClose: boolean) => void;
};

//FixMe: Remove this duplicate form because we have LogInCode form
export const TwoFactorAuthForm: FC<TwoFactorAuthenticationFormProps> = ({ type, onClose }) => {
  const [qrCode, setQrCode] = useState<string | null>(null);
  const formik = useFormik({
    initialValues: {
      code: '',
    },
    validationSchema: TWO_FACTOR_AUTHENTICATION_FORM_SCHEMES,
    onSubmit: async (data) => {
      try {
        //ToDo: remove if access_token is not needed
        const {
          data: { accessToken },
        } = await getServerToken();

        let response;

        if (type === 'enable') {
          //ToDo:Запрос для активации 2FA, изменить на реальный url
          response = await fetch('/api/2fa/verify', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${accessToken}`,
            },
            body: JSON.stringify({ code: data.code }),
          });
        } else {
          //ToDo: Запрос для подтверждения при входе в аккаунт изменить на реальный url
          response = await fetch('/api/2fa/authenticate', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${accessToken}`,
            },
            body: JSON.stringify({ code: data.code }),
          });
        }

        if (!response.ok) {
          throw new Error('Ошибка при проверке кода');
        }

        //ToDo: Возможно потребуется добавить ответ в store
        // const result = await response.json();
        toast.success(type === 'enable' ? '2FA успешно включена' : 'Код успешно подтвержден');
        onClose(false); // Закрываем форму после успеха
      } catch (error) {
        toast.error(RESPONSE_MESSAGES.unknownError);
        console.error(error);
      }
    },
  });

  // Загрузка QR-кода при открытии формы в режиме 'enable'
  useEffect(() => {
    if (type === 'enable') {
      const fetchQrCode = async () => {
        try {
          //ToDo: remove if access_token is not needed
          const {
            data: { accessToken },
          } = await getServerToken();

          //ToDo:Запрос для активации 2FA, изменить на реальный url
          const response = await fetch('/api/2fa/enable', {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          });

          if (!response.ok) {
            throw new Error('Ошибка при получении QR-кода');
          }
          // Предполагаем, что сервер вернет base64 или URL
          const { qrCodeUrl } = await response.json();
          setQrCode(qrCodeUrl);
        } catch (error) {
          toast.error('Не удалось загрузить QR-код');
          console.error(error);
        }
      };

      fetchQrCode();
    }
  }, [type]);

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '');
    formik.setFieldValue('code', value);
  };

  return (
    <form className={styles.form} onSubmit={formik.handleSubmit}>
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
      <h3 className={styles.title}>Двухфакторная аутентификация</h3>
      <p className={styles.text}>
        {type === 'confirm'
          ? 'Пожалуйста, введите код из приложения Google Authenticator, чтобы подтвердить, что вы — владелец\n' +
            'аккаунта'
          : 'Отсканируйте QR-код, в Google Authenticator появится 6-значный код. Введите код подтверждения для включения аутентификации'}
      </p>

      {type === 'enable' && qrCode && (
        <div className={styles.qrCode}>
          <Image src={qrCode} alt="QR-код для Google Authenticator" width={160} height={160} />
        </div>
      )}

      <CustomInput
        name="code"
        placeholder="Код подтверждения"
        inputMode="numeric"
        maxLength={6}
        value={formik.values.code}
        errorText={formik.errors.code}
        isError={!!formik.errors.code}
        onChange={handleInputChange}
        className={styles.input}
      />

      <CustomButton
        type="submit"
        theme={'tertiary'}
        isDisabled={!formik.isValid || !formik.dirty}
        className={styles.button}
      >
        {type === 'confirm' ? 'Подтвердить' : 'Включить'}
      </CustomButton>
    </form>
  );
};
