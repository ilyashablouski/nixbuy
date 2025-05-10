'use client';

import { useState } from 'react';

import styles from './FillBalanceForm.module.scss';
import { topUpWallet } from '@/app/api/payment/payment';
import { topUpItems } from '@/app/finances/constants';
import { CustomButton } from '@/components/CustomButton';
import { CustomInput } from '@/components/CustomInput';
import { CustomParagraph } from '@/components/CustomParagraph';
import { CustomTitle } from '@/components/CustomTitle';
import { PayInfoLabel } from '@/components/PayInfoLabel';
import { ExtraPriceEnum } from '@/components/Payment/types/extra-prices';
import { RadioLabel } from '@/components/RadioLabel';
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import { currentTotalPrice } from '@/store/slices/payments/paymentsSlice';

import commonStyles from '@/components/Payment/payments-modals.module.scss';

//Todo: remove before deploy and replace with real user
const user = {
  balance: 1000,
};

const FillBalanceForm = () => {
  const totalPrice = useAppSelector(currentTotalPrice);
  const topUpSum = totalPrice - user!.balance;
  const isMoreThenMinPrice = topUpSum >= ExtraPriceEnum.minTopUp;

  const [price, setPrice] = useState<string>(
    isMoreThenMinPrice ? String(topUpSum) : String(ExtraPriceEnum.minTopUp),
  );
  const [payMethod, setPayMethod] = useState<string>('russia');

  const dispatch = useAppDispatch();
  //Todo: return when finish modals dev
  // const user = useAppSelector(authedUser);

  const handleFillBalance = async () => {
    //Todo: complete with real payment api logic
    const payload = {
      amount: Number(price),
      returnUrl: 'string',
    };

    const data = await topUpWallet(payMethod, payload);

    console.log(data);
  };

  return (
    <form className={commonStyles.root}>
      <div className={commonStyles.wrapper}>
        <div className={commonStyles.wrapperContent}>
          <CustomTitle as="h4" className={commonStyles.title}>
            Пополнить баланс
          </CustomTitle>

          <div className={styles.formField}>
            <CustomParagraph as="b2" className={styles.formFieldTitle}>
              Сумма пополнения
            </CustomParagraph>
            <CustomInput
              id="price"
              name="price"
              placeholder="Введите сумму"
              theme="valueMoney"
              nameMoney="₽"
              type="number"
              autoComplete="off"
              min={ExtraPriceEnum.minTopUp}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className={styles.formFieldInput}
            />
            <p className={styles.formFieldValidation}>Минимальная сумма пополнения 30&nbsp;₽</p>
          </div>

          <div className={styles.payItemsWrapper}>
            <div className={styles.payItems}>
              {topUpItems.map(({ id, label, value }) => (
                <RadioLabel
                  key={id}
                  label={label}
                  name="topUp"
                  value={value}
                  checked={value === payMethod}
                  onChange={() => setPayMethod(value)}
                  className={styles.payItem}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className={commonStyles.footer}>
        <div className={styles.extraPrices}>
          <p>
            <span>{price}&nbsp;₽</span> Сумма пополнения
          </p>
          <p>
            <span>+{ExtraPriceEnum.serviceComission}&nbsp;₽</span> Комиссия сервиса&nbsp;11%
          </p>
        </div>

        <div className={commonStyles.footerButtons}>
          <PayInfoLabel
            sum={String(Number(price) + ExtraPriceEnum.serviceComission)}
            className={commonStyles.payInfoLabel}
          />
          <CustomButton
            type="button"
            theme="tertiary"
            className={commonStyles.submitBtn}
            onClick={handleFillBalance}
          >
            Пополнить
          </CustomButton>
        </div>
      </div>
    </form>
  );
};

export default FillBalanceForm;
