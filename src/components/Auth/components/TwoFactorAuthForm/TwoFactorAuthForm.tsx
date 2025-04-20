'use client';

import { AxiosError } from 'axios';
import { useFormik } from 'formik';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { ChangeEvent, FC, useEffect, useState } from 'react';
import { toast } from 'react-toastify';

import styles from './TwoFactorAuthForm.module.scss';
import { generate2faQrCode, getServerToken, logInUser, send2faQrCode, setServerToken } from '@/api';
import { TWO_FACTOR_AUTHENTICATION_FORM_SCHEMES } from '@/components/Auth/constants/FORM_SCHEMES';
import { CustomButton } from '@/components/CustomButton';
import { CustomInput } from '@/components/CustomInput';
import { CustomParagraph } from '@/components/CustomParagraph';
import { CustomTitle } from '@/components/CustomTitle';
import { RESPONSE_MESSAGES } from '@/constants/RESPONSE_MESSAGES';
import { SPINNER_DATA_URL } from '@/constants/urls';
import { useAppDispatch } from '@/store/hooks/hooks';
import { setIsUserAuth } from '@/store/slices/auth/isUserAuthSlice';
import { setTwoFactorAuthenticationEnabled, setUser } from '@/store/slices/user/userSlice';
import { ErrorResponse, ICredentials } from '@/types/auth/auth';

interface ITwoFactorAuthFormProps {
  type: 'confirm' | 'enable';
  onClose: () => void;
  credentials?: ICredentials;
}

export const TwoFactorAuthForm: FC<ITwoFactorAuthFormProps> = (
  {
    type,
    onClose,
    credentials = { login: '', password: '' },
  }) => {
  const [qrCode, setQrCode] = useState<Base64URLString>('');
  const dispatch = useAppDispatch();
  const router = useRouter();

  const formik = useFormik({
    initialValues: {
      twoFactorAuthenticationCode: '',
    },
    validationSchema: TWO_FACTOR_AUTHENTICATION_FORM_SCHEMES,

    onSubmit: async (data) => {
      if (type === 'enable') {
        try {
          const {
            data: { accessToken },
          } = await getServerToken();

          const response = await send2faQrCode(data, accessToken);

          if (response?.status !== 201) {
            throw new Error(RESPONSE_MESSAGES.twoFactorQrCodeCheckError);
          }

          const { ok, message } = response.data;
          dispatch(setTwoFactorAuthenticationEnabled(ok));
          toast.success(type === 'enable' ? `${message}` : 'Код успешно подтвержден');
          onClose();
        } catch (error) {
          toast.error(RESPONSE_MESSAGES.unknownError);
          console.error(error);
        }
      } else {
        try {
          const logInUserResp = await logInUser({ ...credentials, code: data.twoFactorAuthenticationCode });

          if (!logInUserResp.data.accessToken || !logInUserResp.data.refreshToken) {
            throw new Error(
              `Failed to log in user. Status: ${logInUserResp.status}. Access token or refresh token is missing`,
            );
          }

          const setTokenResp = await setServerToken({
            accessToken: logInUserResp.data.accessToken,
            refreshToken: logInUserResp.data.refreshToken,
          });

          if (setTokenResp.status !== 200) {
            throw new Error(`Failed to set server tokens. Status: ${setTokenResp.status}`);
          }
          dispatch(setUser(logInUserResp.data.user));
          dispatch(setIsUserAuth(true));
          router.push('/');
        } catch (error: unknown) {
          const axiosError = error as AxiosError<ErrorResponse>;
          toast.error(axiosError?.response?.data.message || RESPONSE_MESSAGES.unknownError);
          console.error(RESPONSE_MESSAGES.unknownError, error);
        }
        onClose();
      }
    },
  });

  useEffect(() => {
    if (type === 'enable') {
      (async () => {
        try {
          const {
            data: { accessToken },
          } = await getServerToken();

          const qrCodeUrlResp = await generate2faQrCode(accessToken);

          if (qrCodeUrlResp.status !== 201) {
            throw new Error(RESPONSE_MESSAGES.twoFactorQrCodeResponseError);
          }

          setQrCode(qrCodeUrlResp.data);
        } catch (error) {
          toast.error(RESPONSE_MESSAGES.twoFactorQrCodeLoadError);
          console.error(error);
        }
      })();
    }
  }, [type]);

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '');
    formik.setFieldValue('twoFactorAuthenticationCode', value);
  };

  return (
    <form className={styles.root} onSubmit={formik.handleSubmit}>
      <div className={styles.wrapper}>
        <div className={styles.wrapperContent}>
          <CustomTitle as="h4" className={styles.title}>
            Двухфакторная аутентификация
          </CustomTitle>
          <CustomParagraph as="b2">
            {type === 'confirm'
              ? 'Пожалуйста, введите код из приложения Google Authenticator, чтобы подтвердить, что вы — владелец\n' +
              'аккаунта'
              : 'Отсканируйте QR-код, в Google Authenticator появится 6-значный код. Введите код подтверждения для включения аутентификации'}
          </CustomParagraph>
        </div>

        {type === 'enable' && (
          <div className={styles.qrCode}>
            <Image
              src={qrCode ? qrCode : SPINNER_DATA_URL}
              alt="QR-код для Google Authenticator"
              width={qrCode ? 160 : 70}
              height={qrCode ? 160 : 70}
            />
          </div>
        )}

        <CustomInput
          name="code"
          placeholder="Код подтверждения"
          inputMode="numeric"
          maxLength={6}
          value={formik.values.twoFactorAuthenticationCode}
          errorText={formik.errors.twoFactorAuthenticationCode}
          isError={!!formik.errors.twoFactorAuthenticationCode}
          onChange={handleInputChange}
          className={styles.input}
        />
      </div>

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
