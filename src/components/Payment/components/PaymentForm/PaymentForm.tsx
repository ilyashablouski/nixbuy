'use client';

import { ChangeEvent } from 'react';

import { CustomButton } from '@/components/CustomButton';
import { CustomCheckbox } from '@/components/CustomCheckbox';
import { CustomLink } from '@/components/CustomLink';
import { CustomTitle } from '@/components/CustomTitle';
import { PayInfoLabel } from '@/components/PayInfoLabel';
import { PAYMENT_PATHS } from '@/components/Payment/components/constants/PAYMENT_PATHS';
import { ExtraPriceEnum } from '@/components/Payment/types/extra-prices';
import ProductCardHoriz from '@/components/ProductCardHoriz';
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import { currentTotalPrice, setPaymentPath, setTotalPrice } from '@/store/slices/payments/paymentsSlice';

import img from '@/app/catalog/component/testPhoto.png';

import styles from '@/components/Payment/payments-modals.module.scss';

//Todo: remove & replace when ready a real data
const testSellingProductItem = {
  title: '☑️170 ГЕМОВ BRAWL STARS на твой аккаунт☑️',
  imgUrl: img,
  owner: 'ShadowFox',
  price: 1000,
  rating: '4.8',
  evaluationCount: 32,
};

const user = {
  id: NaN,
  name: '',
  email: '',
  shortName: '',
  avatar: null,
  balance: 1020,
  rating: '0',
  reviews: [],
  isTelegramNotificationsEnabled: false,
  isTwoFactorAuthenticationEnabled: false,
  createdAt: '',
};

const PaymentForm = () => {
  const dispatch = useAppDispatch();
  //Todo: return when finish modals dev
  // const user = useAppSelector(authedUser);
  const totalPrice = useAppSelector(currentTotalPrice);
  const isEnoughMoney = user!.balance >= totalPrice;

  const handleOperatorCheckChange = (e: ChangeEvent<HTMLInputElement>) => {
    const checked = e.target.checked;
    dispatch(
      setTotalPrice(totalPrice + (checked ? ExtraPriceEnum.operatorCheck : -ExtraPriceEnum.operatorCheck)),
    );
  };

  const handleInsuranceChange = (e: ChangeEvent<HTMLInputElement>) => {
    const checked = e.target.checked;
    dispatch(setTotalPrice(totalPrice + (checked ? ExtraPriceEnum.insurance : -ExtraPriceEnum.insurance)));
  };

  const handlePay = () => {
    //Todo: add real payment api logic

    dispatch(setPaymentPath(PAYMENT_PATHS.paidSuccessfully));
  };

  const handleFillBalance = () => {
    dispatch(setPaymentPath(PAYMENT_PATHS.fillBalance));
  };

  return (
    <form className={styles.root}>
      <div className={styles.wrapper}>
        <div className={styles.wrapperContent}>
          <CustomTitle as="h4" className={styles.title}>
            Оплата
          </CustomTitle>

          <ProductCardHoriz {...testSellingProductItem} />

          <div className={styles.checkboxes}>
            <CustomCheckbox
              id="operator-check"
              name="operator"
              onChange={handleOperatorCheckChange}
              labelStyles={styles.checkboxLabel}
            >
              Проверка оператором{' '}
              <span className={styles.price}>+{ExtraPriceEnum.operatorCheck}&nbsp;₽</span>
              <br />
              <span className={styles.checkboxSubLabel}>Оператор проверяет товар в течение 15 минут</span>
            </CustomCheckbox>
            <CustomCheckbox
              id="insurance-check"
              name="insurance"
              onChange={handleInsuranceChange}
              labelStyles={styles.checkboxLabel}
            >
              Страхование сделки <span className={styles.price}>+{ExtraPriceEnum.insurance}&nbsp;₽</span>
              <br />
              <span className={styles.checkboxSubLabel}>
                В случае мошенничества покупатель получит возврат средств
              </span>
            </CustomCheckbox>
          </div>
        </div>
      </div>

      <div className={styles.footer}>
        <div className={styles.footerButtons}>
          <PayInfoLabel sum={String(totalPrice)} className={styles.payInfoLabel} />
          <CustomButton
            type="button"
            theme="tertiary"
            className={styles.submitBtn}
            onClick={isEnoughMoney ? handlePay : handleFillBalance}
          >
            {isEnoughMoney ? 'Оплатить' : 'Пополнить баланс'}
          </CustomButton>
        </div>

        <p className={styles.footerAgreement}>
          Продолжая, вы соглашаетесь с
          <CustomLink href="#" className={styles.footerContractLink}>
            &nbsp;Договором между продавцом и покупателем
          </CustomLink>
        </p>
      </div>
    </form>
  );
};

export default PaymentForm;
