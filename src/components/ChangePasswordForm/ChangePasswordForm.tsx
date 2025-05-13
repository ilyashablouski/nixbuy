import { AxiosError } from 'axios';
import { useFormik } from 'formik';
import { FC } from 'react';
import { toast } from 'react-toastify';

import { CustomButton } from '../CustomButton';
import { CustomInput } from '../CustomInput';
import styles from './changePasswordForm.module.scss';
import { getServerToken, updateUserProfileReq } from '@/api';
import { ForgotPasswordCaptionBtn } from '@/components/Auth/components/ForgotPasswordCaptionBtn';
import { AUTH_PATHS } from '@/components/Auth/constants/AUTH_PATHS';
import { CHANGE_PASSWORD_FORM_SCHEMES } from '@/components/Auth/constants/FORM_SCHEMES';
import { CustomLink } from '@/components/CustomLink';
import { RESPONSE_MESSAGES } from '@/constants/RESPONSE_MESSAGES';
import { useAppDispatch } from '@/store/hooks/hooks';
import { setAuthPath, setIsAuthPortal } from '@/store/slices/auth/authSlice';
import { setChangePasswordFormValues } from '@/store/slices/auth/twoFactorAuthSlice';
import { ErrorResponse } from '@/types/auth/auth';

import CloseIcon from '@/assets/icons/CloseIcon.svg';
import LogoIcon from '@/assets/icons/LogoIcon.svg';

interface ForgotPasswordFormProps {
  onClose: (onClose: boolean) => void;
}

export const ChangePasswordForm: FC<ForgotPasswordFormProps> = ({ onClose }) => {
  const dispatch = useAppDispatch();

  const formik = useFormik({
    initialValues: {
      oldPassword: '',
      newPassword: '',
      confirmNewPassword: '',
    },
    validationSchema: CHANGE_PASSWORD_FORM_SCHEMES,
    onSubmit: async (data) => {
      try {
        const formData = new FormData();
        formData.append('oldPassword', data.oldPassword);
        formData.append('newPassword', data.newPassword);

        const {
          data: { accessToken },
        } = await getServerToken();

        const response = await updateUserProfileReq(formData, accessToken);

        if (response.data.twoFactorAuthenticationRequired) {
          dispatch(setChangePasswordFormValues(data));
          dispatch(setAuthPath(AUTH_PATHS.confirm2fa));
          dispatch(setIsAuthPortal(true));
        } else {
          toast.success(RESPONSE_MESSAGES.changePasswordSuccess);
        }

        onClose(false);
      } catch (error: unknown) {
        const axiosError = error as AxiosError<ErrorResponse>;
        toast.error(axiosError?.response?.data.message || RESPONSE_MESSAGES.unknownError);
        console.error(RESPONSE_MESSAGES.unknownError, error);
      }
    },
  });

  return (
    <form className={styles.form} onSubmit={formik.handleSubmit}>
      <CustomLink href="/" className={styles.logoLink}>
        <LogoIcon className={styles.logo} />
      </CustomLink>
      <CustomButton theme={'imageOutline'} onClick={() => onClose(false)} className={styles.close_icon}>
        <CloseIcon />
      </CustomButton>
      <p className={styles.title}>Изменить пароль</p>
      <div className={styles.form__wrapper}>
        <CustomInput
          name="oldPassword"
          type="password"
          placeholder="Текущий пароль"
          value={formik.values.oldPassword}
          errorText={formik.errors.oldPassword}
          isError={!!formik.errors.oldPassword}
          onChange={formik.handleChange}
          className={styles.input}
        />
        <CustomInput
          name="newPassword"
          type="password"
          placeholder="Новый пароль"
          value={formik.values.newPassword}
          errorText={formik.errors.newPassword}
          isError={!!formik.errors.newPassword}
          onChange={formik.handleChange}
          className={styles.input}
        />
        <CustomInput
          name="confirmNewPassword"
          type="password"
          placeholder="Подтвердите новый пароль"
          value={formik.values.confirmNewPassword}
          errorText={formik.errors.confirmNewPassword}
          isError={!!formik.errors.confirmNewPassword}
          onChange={formik.handleChange}
          className={styles.input}
        />
      </div>

      <CustomButton theme={'tertiary'} className={styles.button} type="submit">
        Изменить пароль
      </CustomButton>

      <ForgotPasswordCaptionBtn className={styles.forget_password} onCloseForm={onClose} isProfile />
    </form>
  );
};
