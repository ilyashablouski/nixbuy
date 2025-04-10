import classNames from 'classnames';
import { ReactNode } from 'react';

import styles from './PlanCard.module.scss'
import { CustomRadio } from '@/components/CustomRadio';

interface IProps {
    checked: boolean;
    value: string;
    name: string;
    children?: ReactNode;
    onChange: () => void;
    title: string;
    price: string;
}

export const PlanCard = ({ checked, value, name, children, onChange, title, price }: IProps) => {
    return (
        <label className={classNames(styles.card, { [styles.cardSelected]: checked })}>
            <CustomRadio onChange={onChange} value={value} name={name} checked={checked} />
            <div className={styles.cardContent}>
                <div className={styles.cardTitle}>
                    <p>{title}</p>
                    <p>{price}</p>
                </div>
                {children}
            </div>
        </label>
    )
}