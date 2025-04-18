import { useFormik } from 'formik';
import Link from 'next/link';
import { FC } from 'react';
import { toast } from 'react-toastify';

import { CustomButton } from '../CustomButton';
import { CustomInput } from '../CustomInput';
import styles from './changePasswordForm.module.scss';
import { getServerToken, updateUserProfileReq } from '@/api';
import { ForgotPasswordCaptionBtn } from '@/components/Auth/components/ForgotPasswordCaptionBtn';
import { CHANGE_PASSWORD_FORM_SCHEMES } from '@/components/Auth/constants/FORM_SCHEMES';
import { RESPONSE_MESSAGES } from '@/constants/RESPONSE_MESSAGES';
import { useAppSelector } from '@/store/hooks/hooks';
import { authedUser } from '@/store/slices/user/userSlice';

import CloseIcon from '@/assets/icons/CloseIcon.svg';
import LogoIcon from '@/assets/icons/LogoIcon.svg';

interface ForgotPasswordFormProps {
  onClose: (onClose: boolean) => void;
}

export const ChangePasswordForm: FC<ForgotPasswordFormProps> = ({ onClose }) => {
  const user = useAppSelector(authedUser);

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
        // FixMe:Добавляем заглушку для файла, сделать файл необязательным на сервере
        const placeholderFile = new Blob([], { type: 'application/octet-stream' });
        formData.append('file', placeholderFile, 'placeholder.bin');

        console.log('formData', formData);

        const {
          data: { accessToken },
        } = await getServerToken();

        await updateUserProfileReq(formData, accessToken);

        // const newAvatarUrl = response.data.avatar;
        // dispatch(updateUserAvatar(newAvatarUrl));
        toast.success(RESPONSE_MESSAGES.changePasswordSuccess);
        onClose(false);
      } catch (error) {
        toast.error(RESPONSE_MESSAGES.unknownError);
        console.error(error);
      }
    },
  });

  return (
    <form className={styles.form} onSubmit={formik.handleSubmit}>
      <Link href="/" className={styles.logoLink}>
        <LogoIcon className={styles.logo} />
      </Link>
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
