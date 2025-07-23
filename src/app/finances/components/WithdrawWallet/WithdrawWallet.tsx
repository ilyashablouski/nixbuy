"use client"
import { useEffect, useState } from 'react'

import { BankModal } from './components/BankModal'
import { CryptoModal } from './components/CryptoModal'
import { UmoneyModal } from './components/UmoneyModal'
import styles from './WithdrawWallet.module.scss'
import { IPaymentMethods, TPayMethods } from '../../types'
import { getFinalPrice } from '../../utils'
import { BackgroundSubstrate } from '@/components/BackgroundSubstrate'
import { CustomButton } from '@/components/CustomButton'
import { CustomInput } from '@/components/CustomInput'
import { CustomParagraph } from '@/components/CustomParagraph'
import { PayInfoLabel } from '@/components/PayInfoLabel'
import { Portal } from '@/components/Portal'
import { RadioLabel } from '@/components/RadioLabel'
import { useAppDispatch } from '@/store/hooks/hooks'
import { setWithdrawPrice } from '@/store/slices/payments/paymentsSlice'

interface IProps {
  methods: IPaymentMethods[];
}

export const WithdrawWallet = ({ methods }: IProps) => {
  const [price, setPrice] = useState<string>("200");
  const [payMethodData, setPayMethodData] = useState(methods[0]);
  const [payMethod, setPayMethod] = useState<TPayMethods>(methods[0]?.type);
  const [payCommission, setPayCommission] = useState<number>(methods[0]?.commission);

  const [umoneyOpened, setIsUmoneyOpened] = useState<boolean>(false);
  const [bankOpened, setIsBankOpened] = useState<boolean>(false);
  const [cryptoOpened, setIsCryptoOpened] = useState<boolean>(false);

  const finalPrice = getFinalPrice(price, payCommission, "withdraw");

  const dispatch = useAppDispatch();

  useEffect(() => {
    setPayMethodData(methods[0]);
    setPayMethod(methods[0]?.type);
    setPayCommission(methods[0]?.commission);
  }, [methods]);

  const handleSubmit = () => {
    dispatch(setWithdrawPrice(Number(price)));

    if (payMethod === "morune") {
      setIsUmoneyOpened(true)
    }

    else if (payMethod === "antilopay" || payMethod === "overpay") {
      setIsBankOpened(true)
    }

    else if (payMethod === "heleket") {
      setIsCryptoOpened(true)
    }

    else {
      console.log(price, payMethod)
    }
  }

  const onChangePayMethod = (method: IPaymentMethods) => {
    setPayMethodData(method);
    setPayMethod(method.type);
    setPayCommission(method.commission);
  }

  const getPayLabel = () => {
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
          min={200}
          autoComplete="off"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          className={styles.fieldInput}
        />
        <p className={styles.fieldValidation}>Минимальная сумма вывода 200 RUB</p>
      </div>
      <div className={styles.payItems}>
        {methods.map((method) => (
          <RadioLabel
            key={method.id}
            label={method.name}
            name={method.operationType}
            theme="yellow"
            value={method.type}
            checked={method.type === payMethod}
            onChange={() => onChangePayMethod(method)}
            className={styles.payItem}
            rightContent={`${method.commission}%`}
          />
        ))}
      </div>
      <div className={styles.footer}>
        <div className={styles.footerButtons}>
          <PayInfoLabel title="Сумма к выводу" sum={getPayLabel()} theme="yellow" />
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
            <BankModal
              onClose={() => setIsBankOpened(false)}
              bank={payMethod}
              payCommission={payCommission}
            />
          </BackgroundSubstrate>
        </Portal>
      )}
      {cryptoOpened && (
        <Portal>
          <BackgroundSubstrate className={styles.modalBg}>
            <CryptoModal
              onClose={() => setIsCryptoOpened(false)}
              payCommission={payCommission}
              subMethods={payMethod === "heleket" ? payMethodData.subMethods : null}
            />
          </BackgroundSubstrate>
        </Portal>
      )}
    </form>
  )
}