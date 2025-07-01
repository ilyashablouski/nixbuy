'use client';

import { AxiosError } from 'axios';
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';

import styles from './FillBalanceForm.module.scss';
import { domainURL, getServerToken } from '@/api';
import { getPaymentMethods, topUpWallet } from '@/app/api/payment/payment';
import { IPaymentMethods, TPayMethods } from '@/app/finances/types';
import { getFinalPrice } from '@/app/finances/utils';
import { CustomButton } from '@/components/CustomButton';
import { CustomInput } from '@/components/CustomInput';
import { CustomParagraph } from '@/components/CustomParagraph';
import { CustomTitle } from '@/components/CustomTitle';
import { PayInfoLabel } from '@/components/PayInfoLabel';
import { ExtraPriceEnum } from '@/components/Payment/types/extra-prices';
import { RadioLabel } from '@/components/RadioLabel';
import { RESPONSE_MESSAGES } from '@/constants/RESPONSE_MESSAGES';
import { useAppSelector } from '@/store/hooks/hooks';
import { currentTotalPrice, selectCurrentProduct } from '@/store/slices/payments/paymentsSlice';
import { authedUser } from '@/store/slices/user/userSlice';
import { ErrorResponse } from '@/types/auth/auth';

import commonStyles from '@/components/Payment/payments-modals.module.scss';

const SERVICE_COMMISSION = 13;

const FillBalanceForm = () => {
  const user = useAppSelector(authedUser);
  const totalPrice = useAppSelector(currentTotalPrice);
  const currentProduct = useAppSelector(selectCurrentProduct);
  const topUpSum = totalPrice - user!.balance;
  const isMoreThenMinPrice = topUpSum >= ExtraPriceEnum.minTopUp;

  const [price, setPrice] = useState<string>(
    isMoreThenMinPrice ? String(topUpSum) : String(ExtraPriceEnum.minTopUp),
  );
  const [payMethod, setPayMethod] = useState<TPayMethods | null>(null);
  const [fillMethods, setFillMethods] = useState<IPaymentMethods[]>([]);

  const finalPrice = getFinalPrice(price, SERVICE_COMMISSION);
  const commissionAmount = Math.round(finalPrice - Number(price));

  useEffect(() => {
    const getMethods = async () => {
      try {
        const {
          data: { accessToken },
        } = await getServerToken();

        const { data } = await getPaymentMethods("payment", accessToken);
        setFillMethods(data.data);
        setPayMethod(data.data[0]?.type);
      } catch {
        toast.error(RESPONSE_MESSAGES.unknownError);
      }
    }

    getMethods();
  }, []);

  const handleFillBalance = async () => {
    try {
      const {
        data: { accessToken },
      } = await getServerToken();

      const productId = currentProduct?.id;

      const payload = {
        amount: Number(price),
        returnUrl: `${domainURL}announcement/${productId}`
      }

      const data = await topUpWallet(payMethod!, payload, accessToken);
      if (data.data.data.url.length) {
        window.location.href = data.data.data.url;
      }
    } catch (error) {
      const axiosError = error as AxiosError<ErrorResponse>;
      toast.error(axiosError?.response?.data.message || RESPONSE_MESSAGES.unknownError);
    }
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
            <p className={styles.formFieldValidation}>
              Минимальная сумма пополнения {ExtraPriceEnum.minTopUp}&nbsp;₽
            </p>
          </div>

          <div className={styles.payItemsWrapper}>
            <div className={styles.payItems}>
              {fillMethods.map(({ id, name, operationType, type }) => (
                <RadioLabel
                  key={id}
                  label={name}
                  name={operationType}
                  value={type}
                  checked={type === payMethod}
                  onChange={() => setPayMethod(type)}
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
            <span>+{commissionAmount}&nbsp;₽</span> Комиссия сервиса&nbsp;13%
          </p>
        </div>

        <div className={commonStyles.footerButtons}>
          <PayInfoLabel
            sum={finalPrice}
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
