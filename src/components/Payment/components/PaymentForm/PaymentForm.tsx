'use client';

import { ChangeEvent } from 'react';
import { toast } from 'react-toastify';

import styles from './PaymentForm.module.scss';
import { getServerToken } from '@/api';
import { buyAnnouncement } from '@/api/announcement/announcement';
import { CustomButton } from '@/components/CustomButton';
import { CustomCheckbox } from '@/components/CustomCheckbox';
import { CustomLink } from '@/components/CustomLink';
import { CustomTitle } from '@/components/CustomTitle';
import { PayInfoLabel } from '@/components/PayInfoLabel';
import { PAYMENT_PATHS } from '@/components/Payment/components/constants/PAYMENT_PATHS';
import { ExtraPriceEnum } from '@/components/Payment/types/extra-prices';
import ProductCardHoriz from '@/components/ProductCardHoriz';
import { RESPONSE_MESSAGES } from '@/constants/RESPONSE_MESSAGES';
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import { currentTotalPrice, selectCurrentProduct, setIsInsuranceSelected, setIsPurchaseTimerStarted, setPaymentPath, setTotalPrice } from '@/store/slices/payments/paymentsSlice';
import { authedUser } from '@/store/slices/user/userSlice';

import commonStyles from '@/components/Payment/payments-modals.module.scss';

const PaymentForm = () => {
  const dispatch = useAppDispatch();
  // const socket = useContext(SocketContext);

  const user = useAppSelector(authedUser);
  const totalPrice = useAppSelector(currentTotalPrice);
  // const isInsuranceSelected = useAppSelector(selectIsInsuranceSelected);
  // const isOperatorCheckSelected = useAppSelector(selectIsOperatorCheckSelected);
  const product = useAppSelector(selectCurrentProduct);
  const isEnoughMoney = user!.balance >= totalPrice;

  const productImageUrl = product?.image.split(',')[0];
  // const userID = `${user?.id}`;

  // const handleCreateChat = useHandleCreateChat(true, userID);

  // const sendSystemMessage = useSendSystemMessage({
  //   product,
  //   userID,
  //   handleCreateChat,
  // });

  // const handlePurchase = useHandlePurchase({
  //   product,
  //   sendSystemMessage,
  //   userID
  // });

  //TODO: раскомментировать, как будет проверка оператором

  // const handleOperatorCheckChange = (e: ChangeEvent<HTMLInputElement>) => {
  //   const checked = e.target.checked;
  //   dispatch(setIsOperatorCheckSelected(checked));
  //   dispatch(
  //     setTotalPrice(totalPrice + (checked ? ExtraPriceEnum.operatorCheck : -ExtraPriceEnum.operatorCheck)),
  //   );
  // };

  const handleInsuranceChange = (e: ChangeEvent<HTMLInputElement>) => {
    const checked = e.target.checked;
    dispatch(setIsInsuranceSelected(checked));
    dispatch(setTotalPrice(totalPrice + (checked ? ExtraPriceEnum.insurance : -ExtraPriceEnum.insurance)));
  };

  const handlePay = async () => {
    try {
      const {
        data: { accessToken },
      } = await getServerToken();

      await buyAnnouncement({ productId: product!.id }, accessToken);
      dispatch(setPaymentPath(PAYMENT_PATHS.paidSuccessfully));
      // handlePurchase(isOperatorCheckSelected, isInsuranceSelected)
      //   .then(({ chatData, formattedDeadline }) => {
      //     if (socket && chatData && formattedDeadline) {
      //       const { sellerConfirmDataText } = formatConfirmDataMessage(formattedDeadline);

      //       socket.emit('system:message', {
      //         chatId: chatData,
      //         defaultText: null,
      //         roleSpecificTexts: {
      //           seller: sellerConfirmDataText,
      //         },
      //       });
      //     }
      //   })
      dispatch(setIsPurchaseTimerStarted(true));
    } catch (e) {
      toast.error(RESPONSE_MESSAGES.unknownError);
      console.error(RESPONSE_MESSAGES.unknownError, e);
    }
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

          <ProductCardHoriz
            title={product!.title}
            owner={product!.owner.name}
            price={product!.price}
            rating={product!.owner.rating}
            imgUrl={productImageUrl!}
          />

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
