'use client';

import { ChangeEvent, useState } from 'react';

import { CustomButton } from '@/components/CustomButton';
import { CustomCheckbox } from '@/components/CustomCheckbox';
import { CustomTitle } from '@/components/CustomTitle';
import { PayInfoLabel } from '@/components/PayInfoLabel';
import { ExtrasEnum } from '@/components/Payment/types/extras';
import ProductCardHoriz from '@/components/ProductCardHoriz';
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import { currentTotalPrice, setTotalPrice } from '@/store/slices/payments/paymentsSlice';

import img from '@/app/catalog/component/testPhoto.png';

import styles from '@/components/Payment/PaymentForm.module.scss';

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
  const totalPrice = useAppSelector(currentTotalPrice);
  const [, setIsOperatorCheckActive] = useState(false);
  const [, setIsInsuranceActive] = useState(false);

  const handleOperatorCheckChange = (e: ChangeEvent<HTMLInputElement>) => {
    const checked = e.target.checked;
    setIsOperatorCheckActive(checked);
    dispatch(setTotalPrice(totalPrice + (checked ? ExtrasEnum.operatorCheck : -ExtrasEnum.operatorCheck)));
  };

  const handleInsuranceChange = (e: ChangeEvent<HTMLInputElement>) => {
    const checked = e.target.checked;
    setIsInsuranceActive(checked);
    dispatch(setTotalPrice(totalPrice + (checked ? ExtrasEnum.insurance : -ExtrasEnum.insurance)));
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
            <CustomCheckbox id="operator-check" name="operator" onChange={handleOperatorCheckChange}>
              Проверка оператором <span>+{ExtrasEnum.operatorCheck}&nbsp;₽</span>
            </CustomCheckbox>
            <CustomCheckbox id="insurance-check" name="insurance" onChange={handleInsuranceChange}>
              Страхование сделки <span>+{ExtrasEnum.insurance}&nbsp;₽</span>
            </CustomCheckbox>
          </div>
        </div>
      </div>

      <div className={styles.footer}>
        <div className={styles.footerButtons}>
          <PayInfoLabel title="Сумма к оплате" sum={String(totalPrice)} />
          <CustomButton
            type="button"
            theme="tertiary"
            // isDisabled={Number(price) < 30}
            className={styles.submitBtn}
            // onClick={handleSubmit}
          >
            Пополнить
          </CustomButton>
        </div>
      </div>
    </form>
  );
};

export default PaymentForm;
