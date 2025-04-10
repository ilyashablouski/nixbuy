import { ReactNode } from 'react'

import styles from './PayInfoLabel.module.scss'

interface IProps {
    children: ReactNode;
}

export const PayInfoLabel = ({ children }: IProps) => {
    return (
        <div className={styles.label}>{children}</div>
    )
}