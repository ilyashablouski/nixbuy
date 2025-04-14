import Link from 'next/link';
import { useState } from 'react';

import styles from "../Modal.module.scss";
import { cryptoItems } from './constants';
import { CustomButton } from '@/components/CustomButton';
import { CustomInput } from '@/components/CustomInput';
import { CustomParagraph } from '@/components/CustomParagraph';
import { CustomTitle } from '@/components/CustomTitle';
import { PayInfoLabel } from '@/components/PayInfoLabel';
import { RadioLabel } from '@/components/RadioLabel';
import useWindowWidth from "@/hooks/useWindowWidth";

import CloseIcon from "@/assets/icons/CloseIcon.svg";
import LogoIcon from "@/assets/icons/LogoIcon.svg";

interface IProps {
  onClose: () => void;
}

export const CryptoModal = ({ onClose }: IProps) => {
  const [cryptoNum, setCryptoNum] = useState("");
  const [coin, setCoin] = useState("usdt");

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
          Вывести средства через <span>Криптовалюту</span>
        </CustomTitle>
        <CustomParagraph as="b3" className={styles.graySubtitle}>
          Комиссия 1,5%. Срок зачисления до 5 рабочих дней.
        </CustomParagraph>
        <div className={styles.cryptoItems}>
          {cryptoItems.map(({ id, label, value }) => (
            <RadioLabel
              key={id}
              label={label}
              name="coin"
              theme="yellow"
              value={value}
              checked={value === coin}
              onChange={() => setCoin(value)}
              className={styles.cryptoItem}
            />
          ))}
        </div>
        <CustomInput
          id="bank"
          name="bank"
          placeholder="Номер кошелька"
          autoComplete="off"
          value={cryptoNum}
          onChange={(e) => setCryptoNum(e.target.value)}
          className={styles.fieldInput}
        />
        <div className={styles.modalFooter}>
          <PayInfoLabel title="Сумма к выводу" sum="00" theme="yellow" />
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