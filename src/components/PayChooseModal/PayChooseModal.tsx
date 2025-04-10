import Link from 'next/link';
import { useState } from 'react';

import { CustomButton } from '../CustomButton';
import styles from './PayChooseModal.module.scss'
import { BackgroundSubstrate } from '../BackgroundSubstrate';
import { CustomTitle } from '../CustomTitle';
import { PayBalanceModal } from '../PayBalanceModal';
import { PayBankModal } from '../PayBankModal';
import { PayInfoLabel } from '../PayInfoLabel';
import { RadioLabel } from '../RadioLabel';
import { payItems } from './constants';
import { Portal } from '../Portal';
import useWindowWidth from "@/hooks/useWindowWidth";
import { useAppSelector } from '@/store/hooks/hooks';
import { selectChosenPlan } from '@/store/slices/announcement/announcementSlice';

import CloseIcon from "@/assets/icons/CloseIcon.svg";
import LogoIcon from "@/assets/icons/LogoIcon.svg";

interface IProps {
    onClose: () => void;
}

export const PayChooseModal = ({ onClose }: IProps) => {
    const [payWay, setPayWay] = useState("balance");
    const [isBankOpened, setIsBankOpened] = useState(false);
    const [isBalanceOpened, setIsBalanceOpened] = useState(false);
    const windowWidth = useWindowWidth();
    const chosenPlan = useAppSelector(selectChosenPlan);

    const handleChoosePay = () => {
        if (payWay === "balance") {
            setIsBalanceOpened(true)
        }

        if (payWay === "bankCard") {
            setIsBankOpened(true)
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
                    Выберите способ оплаты
                </CustomTitle>
                <div className={styles.modalItems}>
                    {payItems.map(({ id, label, name, value }) => (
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
                    <PayInfoLabel>
                        <p className={styles.modalLabel}>К оплате: <span>{chosenPlan?.price} руб.</span></p>
                    </PayInfoLabel>
                    <CustomButton
                        type="button"
                        theme="tertiary"
                        className={styles.applyBtn}
                        onClick={handleChoosePay}
                    >
                        Оплатить
                    </CustomButton>
                </div>
            </div>
            {isBalanceOpened && (
                <Portal>
                    <BackgroundSubstrate>
                        <PayBalanceModal onClose={() => setIsBalanceOpened(false)} />
                    </BackgroundSubstrate>
                </Portal>
            )}
            {isBankOpened && (
                <Portal>
                    <BackgroundSubstrate>
                        <PayBankModal onClose={() => setIsBankOpened(false)} />
                    </BackgroundSubstrate>
                </Portal>
            )}
        </div>
    )
}