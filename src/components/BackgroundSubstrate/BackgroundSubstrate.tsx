import classNames from "classnames";
import { FC, ReactNode } from "react"

import styles from './BackgroundSubstrate.module.scss'
interface IProps {
    children: ReactNode;
    className?: string; 
}

export const BackgroundSubstrate: FC<IProps> = ({ children, className }) => {
    return <div className={classNames(styles.root, className)}>{children}</div>
}