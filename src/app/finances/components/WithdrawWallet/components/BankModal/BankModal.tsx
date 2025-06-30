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
  bank: string;
}

export const BankModal = ({ onClose, bank }: IProps) => {
  const [cardNum, setCardNum] = useState("");
  const withdrawPrice = useAppSelector(selectWithdrawPrice);

  const windowWidth = useWindowWidth();

  const handleApply = () => {
    //TODO:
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
          Вывести средства на <span>{bank === "russia" ? "карту России" : "иностранную карту"}</span>
        </CustomTitle>
        <CustomParagraph as="b3" className={styles.graySubtitle}>
          Комиссия 7%. Срок зачисления до 5 рабочих дней.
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
          <PayInfoLabel title="Сумма к выводу" sum={withdrawPrice} theme="yellow" />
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