"use client";

import { useFormik } from "formik";

import styles from "./RegistrationForm.module.scss";
import { REGISTRATION_FORM_SCHEMES } from "../../constants/FORM_SCHEMES";
import { IRegistrationForm } from "../../types/registrationForm";
import { CaptchaForm } from "../CaptchaForm";
import { createUser, logInUer, setServerToken } from "@/api/inde";
import { CustomButton } from "@/components/CustomButton";
import { CustomInput } from "@/components/CustomInput";
import { CustomLink } from "@/components/CustomLink";
import { CustomParagraph } from "@/components/CustomParagraph";
import useWindowWidth from "@/hooks/useWindowWidth";

export const RegistrationForm = () => {
  const windowWidth = useWindowWidth();

  const formik = useFormik({
    initialValues: {
      userName: "",
      email: "",
      password: "",
      captcha: false,
    },
    validationSchema: REGISTRATION_FORM_SCHEMES,
    onSubmit: async (data: IRegistrationForm) => {
      try {
        const createUserResp = await createUser({
          name: data.userName,
          email: data.email,
          password: data.password,
        });

        if (createUserResp.status !== 200) {
          throw new Error(
            `Failed to create user. Status: ${createUserResp.status}`
          );
        }

        const logInUserResp = await logInUer({
          login: data.userName,
          password: data.password,
        });

        if (
          !logInUserResp.data.accessToken ||
          !logInUserResp.data.refreshToken
        ) {
          throw new Error(
            `Failed to log in user. Status: ${logInUserResp.status}. Access token or refresh token is missing`
          );
        }

        const setTokenResp = await setServerToken({
          accessToken: logInUserResp.data.accessToken,
          refreshToken: logInUserResp.data.refreshToken,
        });

        if (setTokenResp.status !== 200) {
          throw new Error(
            `Failed to set server tokens. Status: ${setTokenResp.status}`
          );
        }
      } catch (error) {
        console.error(error);
      }

      //   onClose();
    },
  });

  return (
    <form className={styles.root} onSubmit={formik.handleSubmit}>
      <div className={styles.wrapper}>
        <CustomInput
          id="user_name"
          name="userName"
          placeholder="Имя"
          value={formik.values.userName}
          errorText={formik.errors.userName}
          isError={!!formik.errors.userName}
          onChange={formik.handleChange}
          className={styles.input}
        />
        <CustomInput
          id="login_email"
          name="email"
          placeholder="E-mail"
          value={formik.values.email}
          errorText={formik.errors.email}
          isError={!!formik.errors.email}
          onChange={formik.handleChange}
          className={styles.input}
        />
        <CustomInput
          id="login_password"
          name="password"
          placeholder="Пароль"
          value={formik.values.password}
          errorText={formik.errors.password}
          isError={!!formik.errors.password}
          onChange={formik.handleChange}
          className={styles.input}
        />
        <CaptchaForm
          id="login_captcha"
          name="captcha"
          value={formik.values.captcha}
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
          isDisabled={!!Object.keys(formik.errors).length}
        >
          Зарегистрироваться
        </CustomButton>
        {windowWidth && windowWidth > 768 - 0.2 ? (
          <div className={styles.wrapperButtonsBlock}>
            <CustomParagraph as="b6">
              Нажимая на кнопку “Зарегистрироваться”, вы соглашаетесь с
            </CustomParagraph>
            <div className={styles.wrapperButtons}>
              <CustomLink href="/privacy-policy">
                <CustomParagraph as="b6" className={styles.colorBtn}>
                  Политикой конфиденциальности
                </CustomParagraph>
              </CustomLink>
              <CustomLink href="/user-agreement">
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
              <CustomLink href="/privacy-policy">
                <CustomParagraph as="b6" className={styles.colorBtn}>
                  Политикой конфиденциальности
                </CustomParagraph>
              </CustomLink>
              <CustomLink href="/user-agreement">
                <CustomParagraph as="b6" className={styles.colorBtn}>
                  Пользовательским соглашением
                </CustomParagraph>
              </CustomLink>
            </CustomParagraph>
          </div>
        )}
      </div>
    </form>
  );
};
