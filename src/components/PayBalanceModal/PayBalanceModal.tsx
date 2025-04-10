
import { CustomButton } from '../CustomButton';
import styles from './PayBalanceModal.module.scss'
import { CustomTitle } from '../CustomTitle';
import { PayInfoLabel } from '../PayInfoLabel';
import useWindowWidth from "@/hooks/useWindowWidth";
import { useAppSelector } from '@/store/hooks/hooks';
import { selectChosenPlan } from '@/store/slices/announcement/announcementSlice';

import CloseIcon from "@/assets/icons/CloseIcon.svg";

interface IProps {
    onClose: () => void;
}

export const PayBalanceModal = ({ onClose }: IProps) => {
    const windowWidth = useWindowWidth();
    const chosenPlan = useAppSelector(selectChosenPlan);

    const enoughMoney = true;

    const getApplyBtnText = () => {
        return enoughMoney ? "Оплатить с баланса" : "Пополнить кошелек"
    }

    const handlePay = () => {
    }

    return (
        <div className={styles.root}>
            {windowWidth && windowWidth > 768 - 0.2 && (
                <CustomButton
                    theme="imageOutline"
                    className={styles.closeBtn}
                    onClick={onClose}
                >
                    <CloseIcon className={styles.closeIcon} />
                </CustomButton>
            )}
            <div>
                <CustomTitle as="h4" className={styles.modalTitle}>
                    Оплата тарифа с баланса
                </CustomTitle>
                <div className={styles.modalInfo}>
                    <p>На балансе:</p>
                    {enoughMoney ?
                        <span className={styles.modalSuccess}>X руб.</span> :
                        <span className={styles.modalError}>не хватает 20 руб.</span>
                    }
                </div>
                <div className={styles.modalFooter}>
                    <PayInfoLabel>
                        <p className={styles.modalLabel}>К оплате: <span>{chosenPlan?.price} руб.</span></p>
                    </PayInfoLabel>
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
    )
}