import Link from 'next/link';
import { ChangeEvent, useState } from 'react';

import styles from "../Modal.module.scss";
import { CustomButton } from '@/components/CustomButton';
import { CustomInput } from '@/components/CustomInput';
import { CustomParagraph } from '@/components/CustomParagraph';
import { CustomTitle } from '@/components/CustomTitle';
import { PayInfoLabel } from '@/components/PayInfoLabel';
import useWindowWidth from "@/hooks/useWindowWidth";
import { useAppSelector } from '@/store/hooks/hooks';
import { selectWithdrawPrice } from '@/store/slices/payments/paymentsSlice';

import CloseIcon from "@/assets/icons/CloseIcon.svg";
import LogoIcon from "@/assets/icons/LogoIcon.svg";

interface IProps {
  onClose: () => void;
}

export const UmoneyModal = ({ onClose }: IProps) => {
  const [walletNum, setWalletNum] = useState("");
  const withdrawPrice = useAppSelector(selectWithdrawPrice);

  const windowWidth = useWindowWidth();

  const handleApply = () => {
    // TODO
  }

    const onChangeInput = (e: ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      const numValue = Number(value);
  
      if (isNaN(numValue)) {
        setWalletNum((prev) => prev);
      } else {
        setWalletNum(value)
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
          Вывести средства на кошелек <span>Юmoney</span>
        </CustomTitle>
        <CustomParagraph as="b3" className={styles.graySubtitle}>
          Комиссия 7%. Срок зачисления до 5 рабочих дней.
        </CustomParagraph>
        <div className={styles.formField}>
          <CustomParagraph as="b2" className={styles.fieldTitle}>
            Номер телефона
          </CustomParagraph>
          <CustomInput
            id="umoney"
            name="umoney"
            type="tel"
            placeholder="+7 (000) 000-00-00"
            maxlength={11}
            autoComplete="off"
            value={walletNum}
            onChange={(e) => onChangeInput(e)}
            className={styles.fieldInput}
          />
        </div>
        <div className={styles.modalFooter}>
          <PayInfoLabel title="Сумма к выводу" sum={withdrawPrice} theme="yellow" />
          <CustomButton
            type="button"
            theme="primary"
            isDisabled={walletNum.length !== 11}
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