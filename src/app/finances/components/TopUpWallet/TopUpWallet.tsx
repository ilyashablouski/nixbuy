"use client"
import { useState } from "react";

import styles from './TopUpWallet.module.scss'
import { TOP_UP_COMISSION, topUpItems } from "../../constants";
import { getFinalPrice } from "../../utils";
import { topUpWallet } from "@/app/api/payment/payment";
import { CustomButton } from "@/components/CustomButton";
import { CustomInput } from "@/components/CustomInput";
import { CustomParagraph } from "@/components/CustomParagraph";
import { PayInfoLabel } from "@/components/PayInfoLabel";
import { RadioLabel } from "@/components/RadioLabel";

export const TopUpWallet = () => {
  const [price, setPrice] = useState("30");
  const [payMethod, setPayMethod] = useState("russia");

  const handleSubmit = async () => {
    const payload = {
      amount: Number(price),
      returnUrl: "string"
    }

    const data = await topUpWallet(payMethod, payload);

    console.log(data)
  }

  const getPayLabel = () => {
    const finalPrice = getFinalPrice(price, TOP_UP_COMISSION);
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
        {topUpItems.map(({ id, label, value, comission }) => (
          <RadioLabel
            key={id}
            label={label}
            name="topUp"
            value={value}
            checked={value === payMethod}
            onChange={() => setPayMethod(value)}
            className={styles.payItem}
            rightContent={comission}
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