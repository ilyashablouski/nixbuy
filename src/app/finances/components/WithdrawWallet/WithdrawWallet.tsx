"use client"
import { useState } from 'react'

import styles from './WithdrawWallet.module.scss'
import { withdrawItems } from '../../constants'
import { BankModal } from './components/BankModal'
import { CryptoModal } from './components/CryptoModal'
import { UmoneyModal } from './components/UmoneyModal'
import { BackgroundSubstrate } from '@/components/BackgroundSubstrate'
import { CustomButton } from '@/components/CustomButton'
import { CustomInput } from '@/components/CustomInput'
import { CustomParagraph } from '@/components/CustomParagraph'
import { PayInfoLabel } from '@/components/PayInfoLabel'
import { Portal } from '@/components/Portal'
import { RadioLabel } from '@/components/RadioLabel'

export const WithdrawWallet = () => {
  const [price, setPrice] = useState<string>("");
  const [payMethod, setPayMethod] = useState<string>("russia");

  const [umoneyOpened, setIsUmoneyOpened] = useState<boolean>(false);
  const [bankOpened, setIsBankOpened] = useState<boolean>(false);
  const [cryptoOpened, setIsCryptoOpened] = useState<boolean>(false);

  const handleSubmit = () => {
    if (payMethod === "umoney") {
      setIsUmoneyOpened(true)
    }

    else if (payMethod === "russia") {
      setIsBankOpened(true)
    }

    else if (payMethod === "crypto") {
      setIsCryptoOpened(true)
    }

    else {
      console.log(price, payMethod)
    }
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
        <p className={styles.fieldValidation}>Минимальная сумма пополнения 200 RUB</p>
      </div>
      <div className={styles.payItems}>
        {withdrawItems.map(({ id, label, value, comission }) => (
          <RadioLabel
            key={id}
            label={label}
            name="withdraw"
            theme="yellow"
            value={value}
            checked={value === payMethod}
            onChange={() => setPayMethod(value)}
            className={styles.payItem}
            rightContent={comission}
          />
        ))}
      </div>
      <div className={styles.footer}>
        <div>
          <p className={styles.footerText}>При выборе способа оплаты взимается комиссия платежного сервиса <span>70 RUB</span></p>
          <p className={styles.footerText}>Комиссия сети <span>70 RUB</span></p>
        </div>
        <div className={styles.footerButtons}>
          <PayInfoLabel title="Сумма к выводу" sum="12" theme="yellow" />
          <CustomButton
            type="button"
            theme="primary"
            isDisabled={Number(price) < 200}
            className={styles.submitBtn}
            onClick={handleSubmit}
          >
            Вывести
          </CustomButton>
        </div>
      </div>
      {umoneyOpened && (
        <Portal>
          <BackgroundSubstrate className={styles.modalBg}>
            <UmoneyModal onClose={() => setIsUmoneyOpened(false)} />
          </BackgroundSubstrate>
        </Portal>
      )}
      {bankOpened && (
        <Portal>
          <BackgroundSubstrate className={styles.modalBg}>
            <BankModal onClose={() => setIsBankOpened(false)} />
          </BackgroundSubstrate>
        </Portal>
      )}
      {cryptoOpened && (
        <Portal>
          <BackgroundSubstrate className={styles.modalBg}>
            <CryptoModal onClose={() => setIsCryptoOpened(false)} />
          </BackgroundSubstrate>
        </Portal>
      )}
    </form>
  )
}