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

interface IProps {
    onClose: () => void;
}

export const PayBankModal = ({ onClose }: IProps) => {
    const [payWay, setPayWay] = useState("russia");
    const windowWidth = useWindowWidth();
    const chosenPlan = useAppSelector(selectChosenPlan);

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
                    <PayInfoLabel>
                        <p className={styles.modalLabel}>К оплате: <span>{chosenPlan?.price} руб.</span></p>
                    </PayInfoLabel>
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
    )
}