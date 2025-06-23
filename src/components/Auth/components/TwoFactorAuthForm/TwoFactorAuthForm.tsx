'use client';

import { AxiosError } from 'axios';
import { useFormik } from 'formik';
import Image from 'next/image';
import { ChangeEvent, FC, useEffect, useState } from 'react';
import { toast } from 'react-toastify';

import styles from './TwoFactorAuthForm.module.scss';
import { generate2faQrCode, getServerToken, send2faQrCode } from '@/api';
import { AUTH_PATHS } from '@/components/Auth/constants/AUTH_PATHS';
import { TWO_FACTOR_AUTHENTICATION_FORM_SCHEMES } from '@/components/Auth/constants/FORM_SCHEMES';
import { CustomButton } from '@/components/CustomButton';
import { CustomInput } from '@/components/CustomInput';
import { CustomParagraph } from '@/components/CustomParagraph';
import { CustomTitle } from '@/components/CustomTitle';
import { RESPONSE_MESSAGES } from '@/constants/RESPONSE_MESSAGES';
import { SPINNER_DATA_URL } from '@/constants/urls';
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import { currentAuthPath, resetAuthPath } from '@/store/slices/auth/authSlice';
import { setTwoFactorAuthenticationEnabled } from '@/store/slices/user/userSlice';
import { ErrorResponse, ICredentials } from '@/types/auth/auth';
import { getMappedError } from '@/utils/getMappedError';

interface ITwoFactorAuthFormProps {
  type: 'confirm' | 'enable';
  onClose: () => void;
  sendReqWithCode?: (code: string, formData?: any) => Promise<void>;
  credentials?: ICredentials;
}

export const TwoFactorAuthForm: FC<ITwoFactorAuthFormProps> = ({
  type,
  onClose,
  sendReqWithCode,
  //Todo: refactor this logic & move to 2fa slice
  credentials = {
    login: '',
    password: '',
    captchaToken: '',
  },
}) => {
  const [qrCode, setQrCode] = useState<Base64URLString>('');
  const dispatch = useAppDispatch();
  const currentPath = useAppSelector(currentAuthPath);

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
        } catch (error: unknown) {
          const axiosError = error as AxiosError<ErrorResponse>;

          toast.error(getMappedError(axiosError?.response?.data.message));
          console.error(error);
        }
      } else {
        switch (currentPath) {
          case AUTH_PATHS.logInSteps.logInConfirm2fa: {
            await sendReqWithCode!(data.twoFactorAuthenticationCode, credentials);
            break;
          }
          case AUTH_PATHS.confirm2fa: {
            await sendReqWithCode!(data.twoFactorAuthenticationCode);
            break;
          }
        }
      }

      onClose();
      dispatch(resetAuthPath());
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
              : 'Отсканируйте QR-код, в Google Authenticator появится 6-значный код. Введите код подтверждения для включения аутентификации'}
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
        theme="tertiary"
        isDisabled={!formik.isValid || !formik.dirty}
        className={styles.button}
      >
        {type === 'confirm' ? 'Подтвердить' : 'Включить'}
      </CustomButton>
    </form>
  );
};
