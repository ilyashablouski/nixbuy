import { AxiosError } from 'axios';
import Link from 'next/link';
import { useEffect, useState } from 'react';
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
import { RadioLabel } from '@/components/RadioLabel';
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
  payCommission: number;
  subMethods: any[] | null;
}

export const CryptoModal = ({ onClose, payCommission, subMethods }: IProps) => {
  const [cryptoNum, setCryptoNum] = useState("");
  const [coin, setCoin] = useState(subMethods![0]?.value);

  const withdrawPrice = useAppSelector(selectWithdrawPrice);
  const finalPrice = getFinalPrice(`${withdrawPrice}`, payCommission);

  const dispatch = useAppDispatch();
  const windowWidth = useWindowWidth();

  useEffect(() => {
    setCoin(subMethods![0]?.value);
  }, [subMethods]);

  const handleApply = async () => {
    try {
      const {
        data: { accessToken },
      } = await getServerToken();

      const payload = {
        amount: Number(withdrawPrice),
        network: coin,
        destination: cryptoNum,
        returnUrl: `${domainURL}finances`,
        payoutType: "cryptomus"
      }

      const data = await withdrawWallet("cryptomus", payload, accessToken);
      toast.success(RESPONSE_MESSAGES.withdrawSuccess);
      dispatch(updateUserBalance(data.data.data.newBalance));
    } catch (error) {
      const axiosError = error as AxiosError<ErrorResponse>;
      toast.error(axiosError?.response?.data.message || RESPONSE_MESSAGES.unknownError);
    } finally {
      onClose();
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
          Вывести средства через <span>Криптовалюту</span>
        </CustomTitle>
        <CustomParagraph as="b3" className={styles.graySubtitle}>
          Комиссия {payCommission}%. Срок зачисления до 5 рабочих дней.
        </CustomParagraph>
        <div className={styles.cryptoItems}>
          {subMethods!.map(({ id, name, value }) => (
            <RadioLabel
              key={id}
              label={name}
              name="coin"
              theme="yellow"
              value={value}
              checked={value === coin}
              onChange={() => setCoin(value)}
              className={styles.cryptoItem}
            />
          ))}
        </div>
        <div className={styles.formField}>
          <CustomParagraph as="b2" className={styles.fieldTitle}>
            Адрес кошелька
          </CustomParagraph>
          <CustomInput
            id="bank"
            name="bank"
            placeholder="Введите адрес"
            autoComplete="off"
            value={cryptoNum}
            onChange={(e) => setCryptoNum(e.target.value)}
            className={styles.fieldInput}
          />
        </div>
        <div className={styles.modalFooter}>
          <PayInfoLabel title="Сумма к выводу" sum={finalPrice} theme="yellow" />
          <CustomButton
            type="button"
            theme="primary"
            isDisabled={!cryptoNum.length}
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