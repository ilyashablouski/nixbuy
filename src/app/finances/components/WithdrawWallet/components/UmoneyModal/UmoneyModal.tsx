import Link from 'next/link';
import { useState } from 'react';

import styles from "../Modal.module.scss";
import { CustomButton } from '@/components/CustomButton';
import { CustomInput } from '@/components/CustomInput';
import { CustomParagraph } from '@/components/CustomParagraph';
import { CustomTitle } from '@/components/CustomTitle';
import { PayInfoLabel } from '@/components/PayInfoLabel';
import useWindowWidth from "@/hooks/useWindowWidth";

import CloseIcon from "@/assets/icons/CloseIcon.svg";
import LogoIcon from "@/assets/icons/LogoIcon.svg";

interface IProps {
  onClose: () => void;
}

export const UmoneyModal = ({ onClose }: IProps) => {
  const [walletNum, setWalletNum] = useState("");

  const windowWidth = useWindowWidth();

  const handleApply = () => {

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
          Комиссия 5%. Срок зачисления до 5 рабочих дней.
        </CustomParagraph>
        <CustomInput
          id="umoney"
          name="umoney"
          placeholder="Номер кошелька"
          autoComplete="off"
          value={walletNum}
          onChange={(e) => setWalletNum(e.target.value)}
          className={styles.fieldInput}
        />
        <div className={styles.modalFooter}>
          <PayInfoLabel title="Сумма к выводу" sum="00" theme="yellow" />
          <CustomButton
            type="button"
            theme="primary"
            isDisabled={!walletNum.length}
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