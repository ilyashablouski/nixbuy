"use client"
import { useState } from "react";

import styles from './TopUpWallet.module.scss'
import { topUpItems } from "../../constants";
import { CustomButton } from "@/components/CustomButton";
import { CustomInput } from "@/components/CustomInput";
import { CustomParagraph } from "@/components/CustomParagraph";
import { PayInfoLabel } from "@/components/PayInfoLabel";
import { RadioLabel } from "@/components/RadioLabel";

export const TopUpWallet = () => {
  const [price, setPrice] = useState("");
  const [payMethod, setPayMethod] = useState("russia");

  const handleSubmit = () => {
    console.log(price, payMethod)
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
        <p className={styles.footerText}>При выборе способа оплаты взимается комиссия платежного сервиса <span>70 RUB</span></p>
        <div className={styles.footerButtons}>
          <PayInfoLabel title="Сумма к оплате" sum="12" />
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