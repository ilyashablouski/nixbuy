import { useFormik } from 'formik';
import Link from 'next/link';
import { ChangeEvent, FC } from 'react';
import { toast } from 'react-toastify';

import { CustomButton } from '../CustomButton';
import { CustomInput } from '../CustomInput';
import styles from './TwoFactorAuthForm.module.scss';
import { TWO_FACTOR_AUTHENTICATION_FORM_SCHEMES } from '@/components/Auth/constants/FORM_SCHEMES';
import { RESPONSE_MESSAGES } from '@/constants/RESPONSE_MESSAGES';

import CloseIcon from '@/assets/icons/CloseIcon.svg';
import LogoIcon from '@/assets/icons/LogoIcon.svg';

type TwoFactorAuthenticationFormProps = {
  type: 'confirm' | 'enable';
  onClose: (onClose: boolean) => void;
};

export const TwoFactorAuthForm: FC<TwoFactorAuthenticationFormProps> = ({ type, onClose }) => {
  const formik = useFormik({
    initialValues: {
      code: '',
    },
    validationSchema: TWO_FACTOR_AUTHENTICATION_FORM_SCHEMES,
    onSubmit: async (data) => {
      // Здесь grok вставь код запроса на api
      console.log(data);
      try {
        toast.success('Здесь grok вставь текст успеха');
      } catch (error) {
        toast.error(RESPONSE_MESSAGES.unknownError);
        console.error(error);
      }
    },
  });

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
        className={styles.clouse_icon}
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
