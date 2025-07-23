import { AxiosError } from 'axios';
import Link from 'next/link';
import { ChangeEvent, useState } from 'react';
import { toast } from 'react-toastify';

import styles from "../Modal.module.scss";
import { domainURL, getServerToken } from '@/api';
import { withdrawWallet } from '@/app/api/payment/payment';
import { getFinalPrice } from '@/app/finances/utils';
import { CustomButton } from '@/components/CustomButton';
import { CustomInput } from '@/components/CustomInput';
import { CustomParagraph } from '@/components/CustomParagraph';
import { CustomTitle } from '@/components/CustomTitle';
import { PayInfoLabel } from '@/components/PayInfoLabel';
import { RESPONSE_MESSAGES } from '@/constants/RESPONSE_MESSAGES';
import useWindowWidth from "@/hooks/useWindowWidth";
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import { selectWithdrawPrice } from '@/store/slices/payments/paymentsSlice';
import { updateUserBalance } from '@/store/slices/user/userSlice';
import { ErrorResponse } from '@/types/auth/auth';

import CloseIcon from "@/assets/icons/CloseIcon.svg";
import LogoIcon from "@/assets/icons/LogoIcon.svg";

interface IProps {
  onClose: () => void;
  bank: string;
  payCommission: number;
}

export const BankModal = ({ onClose, payCommission, bank }: IProps) => {
  const [cardNum, setCardNum] = useState("");
  const withdrawPrice = useAppSelector(selectWithdrawPrice);

  const finalPrice = getFinalPrice(String(withdrawPrice), payCommission, "withdraw");

  const dispatch = useAppDispatch();
  const windowWidth = useWindowWidth();

  const handleApply = async () => {
    try {
      const {
        data: { accessToken },
      } = await getServerToken();

      const payload = {
        amount: Number(withdrawPrice),
        destination: cardNum,
        returnUrl: `${domainURL}finances`,
        payoutType: "card"
      }
      //TODO: добавить overpay, как будет на бэке
      const data = await withdrawWallet("antilopay", payload, accessToken);
      toast.success(RESPONSE_MESSAGES.withdrawSuccess);
      dispatch(updateUserBalance(data.data.data.newBalance));
    } catch (error) {
      const axiosError = error as AxiosError<ErrorResponse>;
      toast.error(axiosError?.response?.data.message || RESPONSE_MESSAGES.unknownError);
    } finally {
      onClose();
    }
  }

  const onChangeInput = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const numValue = Number(value);

    if (isNaN(numValue)) {
      setCardNum((prev) => prev);
    } else {
      setCardNum(value)
    }
  }

  const renderModalHeader = () => {
    if (windowWidth) {
      if (windowWidth > 768 - 0.2) {
        return (
          <CustomButton
            theme="imageOutline"
            className={styles.closeBtn}
            onClick={onClose}
          >
            <CloseIcon className={styles.closeIcon} />
          </CustomButton>
        )
      }

      return (
        <div className={styles.header}>
          <Link href="/" className={styles.logoLink}>
            <LogoIcon className={styles.logo} />
          </Link>
          <CustomButton
            theme="imageOutline"
            className={styles.closeBtn}
            onClick={onClose}
          >
            <CloseIcon className={styles.closeIcon} />
          </CustomButton>
        </div>
      )
    }
  }

  return (
    <div className={styles.root}>
      {renderModalHeader()}
      <div>
        <CustomTitle as="h4" className={styles.modalTitle}>
          Вывести средства на <span>{bank === "one-payment" ? "карту России" : "иностранную карту"}</span>
        </CustomTitle>
        <CustomParagraph as="b3" className={styles.graySubtitle}>
          Комиссия {payCommission}%. Срок зачисления до 5 рабочих дней.
        </CustomParagraph>
        <div className={styles.formField}>
          <CustomParagraph as="b2" className={styles.fieldTitle}>
            Номер карты
          </CustomParagraph>
          <CustomInput
            id="bank"
            name="bank"
            type="tel"
            maxlength={16}
            placeholder="0000 0000 0000 0000"
            autoComplete="off"
            value={cardNum}
            onChange={(e) => onChangeInput(e)}
            className={styles.fieldInput}
          />
        </div>
        <div className={styles.modalFooter}>
          <PayInfoLabel title="Сумма к выводу" sum={finalPrice} theme="yellow" />
          <CustomButton
            type="button"
            theme="primary"
            isDisabled={cardNum.length !== 16}
            className={styles.applyBtn}
            onClick={handleApply}
          >
            Вывести
          </CustomButton>
        </div>
      </div>
    </div>
  )
}