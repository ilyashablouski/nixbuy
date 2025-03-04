"use client";

import { useFormik } from "formik";

import styles from "./CreateNewPasswordForm.module.scss";
import { CREATE_NEW_PASSWORD_FORM_SCHEMES } from "../../constants/FORM_SCHEMES";
import { CustomButton } from "@/components/CustomButton";
import { CustomInput } from "@/components/CustomInput";
import { CustomParagraph } from "@/components/CustomParagraph";
import { CustomTitle } from "@/components/CustomTitle";

export const CreateNewPasswordForm = () => {
  const formik = useFormik({
    initialValues: {
      password: "",
      repeatPassword: "",
    },
    validationSchema: CREATE_NEW_PASSWORD_FORM_SCHEMES,
    onSubmit: () => {
      //   onClose();
    },
  });

  return (
    <form className={styles.root} onSubmit={formik.handleSubmit}>
      <div className={styles.wrapper}>
        <div className={styles.wrapperContent}>
          <CustomTitle as="h4" className={styles.colorBtn}>
            Придумайте новый пароль
          </CustomTitle>
          <CustomParagraph as="b3">
            Пароль должен содержать не менее 8 символов
          </CustomParagraph>
        </div>
        <CustomInput
          id="new_password"
          name="password"
          placeholder="Новый пароль"
          value={formik.values.password}
          errorText={formik.errors.password}
          isError={!!formik.errors.password}
          onChange={formik.handleChange}
          className={styles.input}
        />
        <CustomInput
          id="repeat_new_password"
          name="repeatPassword"
          placeholder="Повторите пароль"
          value={formik.values.repeatPassword}
          errorText={formik.errors.repeatPassword}
          isError={!!formik.errors.repeatPassword}
          onChange={formik.handleChange}
          className={styles.input}
        />
      </div>
      <CustomButton
        type="submit"
        theme="tertiary"
        isDisabled={!!Object.keys(formik.errors).length}
        className={styles.submitBtn}
      >
        Изменить пароль
      </CustomButton>
    </form>
  );
};
