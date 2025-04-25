
import Link from 'next/link';

import { CustomButton } from '../CustomButton';
import styles from './PayBalanceModal.module.scss'
import { CustomTitle } from '../CustomTitle';
import { PayInfoLabel } from '../PayInfoLabel';
import useWindowWidth from "@/hooks/useWindowWidth";
import { useAppSelector } from '@/store/hooks/hooks';
import { selectChosenPlan } from '@/store/slices/announcement/announcementSlice';
import { selectUser } from '@/store/slices/user/userSlice';

import CloseIcon from "@/assets/icons/CloseIcon.svg";
import LogoIcon from "@/assets/icons/LogoIcon.svg";

interface IProps {
  onClose: () => void;
}

export const PayBalanceModal = ({ onClose }: IProps) => {
  const windowWidth = useWindowWidth();
  const chosenPlan = useAppSelector(selectChosenPlan);
  const user = useAppSelector(selectUser);

  const enoughMoney = user!.balance >= Number(chosenPlan?.price);
  const diff = Number(chosenPlan?.price) - user!.balance;

  const getApplyBtnText = () => {
    return enoughMoney ? "Оплатить с баланса" : "Пополнить кошелек"
  }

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
            Оплата тарифа с баланса
          </CustomTitle>
          <div className={styles.modalInfo}>
            <p>На балансе:</p>
            {enoughMoney ?
              <span className={styles.modalSuccess}>{user?.balance} ₽</span> :
              <span className={styles.modalError}>не хватает {diff} ₽</span>
            }
          </div>
          <div className={styles.modalFooter}>
            <PayInfoLabel title="К оплате" sum={chosenPlan?.price} />
            <CustomButton
              type="button"
              theme="tertiary"
              className={styles.applyBtn}
              onClick={handlePay}
            >
              {getApplyBtnText()}
            </CustomButton>
            {!enoughMoney && (
              <CustomButton
                type="button"
                theme="outline2"
                className={styles.applyBtn}
                onClick={onClose}
              >
                Выбрать другой способ оплаты
              </CustomButton>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}