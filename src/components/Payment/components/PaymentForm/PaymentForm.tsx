'use client';

import { ChangeEvent } from 'react';

import styles from './PaymentForm.module.scss';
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
import { authedUser } from '@/store/slices/user/userSlice';

import img from '@/app/products/component/testPhoto.png';

import commonStyles from '@/components/Payment/payments-modals.module.scss';

//Todo: remove & replace when ready a real data
const testSellingProductItem = {
  title: '☑️170 ГЕМОВ BRAWL STARS на твой аккаунт☑️',
  imgUrl: img,
  owner: 'ShadowFox',
  price: 1000,
  rating: '4.8',
  evaluationCount: 32,
};

const PaymentForm = () => {
  const dispatch = useAppDispatch();
  const user = useAppSelector(authedUser);
  const totalPrice = useAppSelector(currentTotalPrice);
  const isEnoughMoney = user!.balance >= totalPrice;

  //TODO: раскомментировать, как будет проверка оператором

  // const handleOperatorCheckChange = (e: ChangeEvent<HTMLInputElement>) => {
  //   const checked = e.target.checked;
  //   dispatch(
  //     setTotalPrice(totalPrice + (checked ? ExtraPriceEnum.operatorCheck : -ExtraPriceEnum.operatorCheck)),
  //   );
  // };

  const handleInsuranceChange = (e: ChangeEvent<HTMLInputElement>) => {
    const checked = e.target.checked;
    dispatch(setTotalPrice(totalPrice + (checked ? ExtraPriceEnum.insurance : -ExtraPriceEnum.insurance)));
  };

  const handlePay = () => {
    //Todo: add real payment api logic

    //then successfully redirect to success modal
    dispatch(setPaymentPath(PAYMENT_PATHS.paidSuccessfully));
  };

  const handleFillBalance = () => {
    dispatch(setPaymentPath(PAYMENT_PATHS.fillBalance));
  };

  return (
    <form className={commonStyles.root}>
      <div className={commonStyles.wrapper}>
        <div className={commonStyles.wrapperContent}>
          <CustomTitle as="h4" className={commonStyles.title}>
            Оплата
          </CustomTitle>

          <ProductCardHoriz {...testSellingProductItem} />

          <div className={styles.checkboxes}>
            {/* TODO: раскомментировать, как будет проверка оператором */}
            {/* <CustomCheckbox
              id="operator-check"
              name="operator"
              onChange={handleOperatorCheckChange}
              labelStyles={styles.checkboxLabel}
            >
              Проверка оператором{' '}
              <span className={styles.price}>+{ExtraPriceEnum.operatorCheck}&nbsp;₽</span>
              <br />
              <span className={styles.checkboxSubLabel}>Оператор проверяет товар в течение 15 минут</span>
            </CustomCheckbox> */}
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

      <div className={commonStyles.footer}>
        <div className={commonStyles.footerButtons}>
          <PayInfoLabel sum={String(totalPrice)} className={commonStyles.payInfoLabel} />
          <CustomButton
            type="button"
            theme="tertiary"
            className={commonStyles.submitBtn}
            onClick={isEnoughMoney ? handlePay : handleFillBalance}
          >
            {isEnoughMoney ? 'Оплатить' : 'Пополнить баланс'}
          </CustomButton>
        </div>

        <p className={commonStyles.footerAgreement}>
          Продолжая, вы соглашаетесь с
          <CustomLink href="/documents/contract.pdf" className={commonStyles.footerContractLink}>
            &nbsp;Договором между продавцом и покупателем
          </CustomLink>
        </p>
      </div>
    </form>
  );
};

export default PaymentForm;
