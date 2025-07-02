
import styles from './PaidSuccessfullyForm.module.scss';
import { CustomButton } from '@/components/CustomButton';
import { CustomTitle } from '@/components/CustomTitle';
import ProductCardHoriz from '@/components/ProductCardHoriz';
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import { resetPaymentPath, selectCurrentProduct, setIsPaymentPortal } from '@/store/slices/payments/paymentsSlice';
import { formatDeadline } from '@/utils/dates';

import commonStyles from '@/components/Payment/payments-modals.module.scss';

const PaidSuccessfullyForm = () => {
  const dispatch = useAppDispatch();
  const product = useAppSelector(selectCurrentProduct);

  const productImageUrl = product?.image.split(',')[0];

  const handleClick = () => {
    dispatch(setIsPaymentPortal(false));
    dispatch(resetPaymentPath());
  };

  return (
    <form className={commonStyles.root}>
      <div className={commonStyles.wrapper}>
        <div className={commonStyles.wrapperContent}>
          <CustomTitle as="h4" className={commonStyles.title}>
            Оплата успешна 🎉
          </CustomTitle>

          <p className={styles.description}>
            <span className={styles.descriptionTitle}>
              🔒&nbsp;Вы приобрели “{product!.title}”
            </span>
            <span>У продавца есть 24 часа (до {formatDeadline()}), чтобы отправить вам данные.</span>
            <span>Ваша покупка под защитой Nixbuy.</span>
          </p>

          <ProductCardHoriz
            title={product!.title}
            owner={product!.owner.name}
            price={product!.price}
            rating={product!.owner.rating}
            imgUrl={productImageUrl!}
          />
        </div>
      </div>

      <div className={commonStyles.footer}>
        <CustomButton type="button" theme="outline2" className={styles.linkButton} onClick={handleClick}>
          Чат с продавцом
        </CustomButton>
      </div>
    </form>
  );
};

export default PaidSuccessfullyForm;
