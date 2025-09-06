'use client';

import { useFormik } from 'formik';
import { FC } from 'react';
import { toast } from 'react-toastify';

import styles from './RegistrationForm.module.scss';
import { AUTH_PATHS } from '../../constants/AUTH_PATHS';
import { REGISTRATION_FORM_SCHEMES } from '../../constants/FORM_SCHEMES';
import { IRegistrationForm } from '../../types/registrationForm';
import { CaptchaForm } from '../CaptchaForm';
import { createUser } from '@/api';
import { CustomButton } from '@/components/CustomButton';
import { CustomInput } from '@/components/CustomInput';
import { CustomLink } from '@/components/CustomLink';
import { CustomParagraph } from '@/components/CustomParagraph';
import { RESPONSE_MESSAGES } from '@/constants/RESPONSE_MESSAGES';
import useWindowWidth from '@/hooks/useWindowWidth';

const REFERRAL_CODE_KEY = 'referralCode';

interface IProps {
  setActiveFormHandler: (value: string) => void;
}

export const RegistrationForm: FC<IProps> = ({ setActiveFormHandler }) => {
  const windowWidth = useWindowWidth();

  const formik = useFormik({
    initialValues: {
      userName: '',
      email: '',
      password: '',
      captchaToken: '',
      captcha: false,
    },
    validationSchema: REGISTRATION_FORM_SCHEMES,
    onSubmit: async (data: IRegistrationForm) => {
      try {
        // Get referral code from localStorage if it exists
        const referralCode = typeof window !== 'undefined' ? localStorage.getItem(REFERRAL_CODE_KEY) : null;
        
        // Нормализуем email - приводим к нижнему регистру
        const normalizedEmail = data.email.toLowerCase().trim();

        const resp = await createUser({
          name: data.userName,
          email: normalizedEmail,
          password: data.password,
          captchaToken: data.captchaToken,
          ...(referralCode && { referralCode }),
        });

        if (resp.data.ok) {
          // Clear referral code from localStorage after successful registration
          if (typeof window !== 'undefined' && referralCode) {
            localStorage.removeItem(REFERRAL_CODE_KEY);
          }
          setActiveFormHandler(AUTH_PATHS.registrationSteps.registrationCode);
        } else {
          toast.error(RESPONSE_MESSAGES.occupiedEmail);
        }
      } catch (error) {
        console.error(error);
      }
    },
  });

  return (
    <form className={styles.root} onSubmit={formik.handleSubmit}>
      <div className={styles.wrapper}>
        <CustomInput
          id="registration_form_user_name"
          name="userName"
          placeholder="Имя"
          value={formik.values.userName}
          errorText={formik.errors.userName}
          isError={!!formik.errors.userName}
          onChange={formik.handleChange}
          className={styles.input}
        />
        <CustomInput
          id="registration_form_email"
          name="email"
          placeholder="E-mail"
          value={formik.values.email}
          errorText={formik.errors.email}
          isError={!!formik.errors.email}
          onChange={formik.handleChange}
          className={styles.input}
        />
        <CustomInput
          id="registration_form_password"
          name="password"
          type="password"
          placeholder="Пароль"
          value={formik.values.password}
          errorText={formik.errors.password}
          isError={!!formik.errors.password}
          onChange={formik.handleChange}
          className={styles.input}
        />
        <CaptchaForm
          key="registration-captcha"
          name="captcha"
          onChange={formik.handleChange}
          isError={!!formik.errors.captcha}
          errorText={formik.errors.captcha}
          className={styles.captcha}
        />
      </div>
      <div className={styles.wrapperRegistrationButton}>
        <CustomButton
          type="submit"
          theme="tertiary"
          className={styles.submitBtn}
          isDisabled={!formik.isValid || !formik.dirty}
        >
          Зарегистрироваться
        </CustomButton>
        {windowWidth && windowWidth > 768 - 0.2 ? (
          <div className={styles.wrapperButtonsBlock}>
            <CustomParagraph as="b6">
              Нажимая на кнопку “Зарегистрироваться”, вы соглашаетесь с
            </CustomParagraph>
            <div className={styles.wrapperButtons}>
              <CustomLink href="/documents/privacy-policy.pdf">
                <CustomParagraph as="b6" className={styles.colorBtn}>
                  Политикой конфиденциальности
                </CustomParagraph>
              </CustomLink>
              <CustomLink href="/documents/user-agreement.pdf">
                <CustomParagraph as="b6" className={styles.colorBtn}>
                  Пользовательским соглашением
                </CustomParagraph>
              </CustomLink>
            </div>
          </div>
        ) : (
          <div className={styles.wrapperButtonsBlock}>
            <CustomParagraph as="b6">
              Нажимая на кнопку “Зарегистрироваться”, вы соглашаетесь с
            </CustomParagraph>
            <CustomLink href="/documents/privacy-policy.pdf">
              <CustomParagraph as="b6" className={styles.colorBtn}>
                Политикой конфиденциальности
              </CustomParagraph>
            </CustomLink>
            <CustomLink href="/documents/user-agreement.pdf">
              <CustomParagraph as="b6" className={styles.colorBtn}>
                Пользовательским соглашением
              </CustomParagraph>
            </CustomLink>
          </div>
        )}
      </div>
    </form>
  );
};
