import Link from 'next/link';
import { useState } from 'react';

import { CustomButton } from '../CustomButton';
import styles from './PayBankModal.module.scss'
import { CustomTitle } from '../CustomTitle';
import { PayInfoLabel } from '../PayInfoLabel';
import { RadioLabel } from '../RadioLabel';
import { bankCardsItems } from './constants';
import useWindowWidth from "@/hooks/useWindowWidth";
import { useAppSelector } from '@/store/hooks/hooks';
import { selectChosenPlan } from '@/store/slices/announcement/announcementSlice';

import CloseIcon from "@/assets/icons/CloseIcon.svg";
import LogoIcon from "@/assets/icons/LogoIcon.svg";

interface IProps {
  onClose: () => void;
}

export const PayBankModal = ({ onClose }: IProps) => {
  const [payWay, setPayWay] = useState("russia");
  const windowWidth = useWindowWidth();
  const chosenPlan = useAppSelector(selectChosenPlan);

  const handlePay = () => {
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
      <div className={styles.modalContainer}>
        <div>
          <CustomTitle as="h4" className={styles.modalTitle}>
            Выберите способ оплаты
          </CustomTitle>
          <div className={styles.modalItems}>
            {bankCardsItems.map(({ id, label, name, value }) => (
              <RadioLabel
                key={id}
                label={label}
                name={name}
                value={value}
                checked={value === payWay}
                onChange={() => setPayWay(value)}
              />
            ))}
          </div>
          <div className={styles.modalFooter}>
            <PayInfoLabel title="К оплате" sum={chosenPlan?.price} />
            <CustomButton
              type="button"
              theme="tertiary"
              className={styles.applyBtn}
              onClick={handlePay}
            >
              Оплатить
            </CustomButton>
          </div>
        </div>
      </div>
    </div>
  )
}