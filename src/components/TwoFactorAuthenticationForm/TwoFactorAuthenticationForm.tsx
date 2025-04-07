import Link from 'next/link';
import { FC } from 'react';

import { CustomButton } from '../CustomButton';
import { CustomInput } from '../CustomInput';
import styles from './twoFactor.module.scss';

import CloseIcon from '@/assets/icons/CloseIcon.svg';
import LogoIcon from '@/assets/icons/LogoIcon.svg';

type TwoFactorAuthenticationFormProps = {
  onClose: (onClose: boolean) => void;
};

export const TwoFactorAuthenticationForm: FC<TwoFactorAuthenticationFormProps> = ({ onClose }) => {
  return (
    <form className={styles.form}>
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
        Пожалуйста, введите код из приложения Google Authenticator, чтобы подтвердить, что вы — владелец
        аккаунта
      </p>
      <CustomInput
        placeholder="Код подтверждения"
        value={''}
        className={styles.input}
        onChange={() => {}}
      />

      <CustomButton theme={'tertiary'} className={styles.button}>
        Подтвердить
      </CustomButton>
    </form>
  );
};
