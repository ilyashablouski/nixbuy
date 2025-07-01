"use client"
import { AxiosError } from "axios";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import styles from './TopUpWallet.module.scss'
import { IPaymentMethods, TCommissionAndType, TPayMethods } from "../../types";
import { getFinalPrice } from "../../utils";
import { domainURL, getServerToken } from "@/api";
import { topUpWallet } from "@/app/api/payment/payment";
import { CustomButton } from "@/components/CustomButton";
import { CustomInput } from "@/components/CustomInput";
import { CustomParagraph } from "@/components/CustomParagraph";
import { PayInfoLabel } from "@/components/PayInfoLabel";
import { RadioLabel } from "@/components/RadioLabel";
import { RESPONSE_MESSAGES } from "@/constants/RESPONSE_MESSAGES";
import { ErrorResponse } from "@/types/auth/auth";

interface IProps {
  methods: IPaymentMethods[];
}

export const TopUpWallet = ({ methods }: IProps) => {
  const [price, setPrice] = useState("30");
  const [payMethod, setPayMethod] = useState<TPayMethods>(methods[0]?.type);
  const [payCommission, setPayCommission] = useState<number>(methods[0]?.commission);

  useEffect(() => {
    setPayMethod(methods[0]?.type)
    setPayCommission(methods[0]?.commission);
  }, [methods]);

  const handleSubmit = async () => {
    try {
      const {
        data: { accessToken },
      } = await getServerToken();

      const payload = {
        amount: Number(price),
        returnUrl: `${domainURL}finances`
      }

      const data = await topUpWallet(payMethod, payload, accessToken);
      if (data.data.data.url.length) {
        window.location.href = data.data.data.url;
      }
    } catch (error) {
      const axiosError = error as AxiosError<ErrorResponse>;
      toast.error(axiosError?.response?.data.message || RESPONSE_MESSAGES.unknownError);
    }
  }

  const onChangePayMethod = ({ type, commission }: TCommissionAndType) => {
    setPayMethod(type);
    setPayCommission(commission);
  }

  const getPayLabel = () => {
    const finalPrice = getFinalPrice(price, payCommission);
    return price.length ? String(finalPrice) : "0"
  }

  return (
    <form className={styles.form}>
      <div className={styles.formField}>
        <CustomParagraph as="b2" className={styles.fieldTitle}>
          Цена
        </CustomParagraph>
        <CustomInput
          id="price"
          name="price"
          placeholder="Введите сумму"
          theme="valueMoney"
          nameMoney="RUB"
          type="number"
          autoComplete="off"
          min={30}
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          className={styles.fieldInput}
        />
        <p className={styles.fieldValidation}>Минимальная сумма пополнения 30 RUB</p>
      </div>
      <div className={styles.payItems}>
        {methods.map(({ id, name, type, operationType, commission }) => (
          <RadioLabel
            key={id}
            label={name}
            name={operationType}
            value={type}
            checked={type === payMethod}
            onChange={() => onChangePayMethod({ type, commission })}
            className={styles.payItem}
            rightContent={`${commission}%`}
          />
        ))}
      </div>
      <div className={styles.footer}>
        <div className={styles.footerButtons}>
          <PayInfoLabel title="Сумма к оплате" sum={getPayLabel()} />
          <CustomButton
            type="button"
            theme="tertiary"
            isDisabled={Number(price) < 30}
            className={styles.submitBtn}
            onClick={handleSubmit}
          >
            Пополнить
          </CustomButton>
        </div>
      </div>
    </form>
  )
}