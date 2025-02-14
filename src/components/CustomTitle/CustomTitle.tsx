import classNames from "classnames";
import { ElementType, FC, ReactNode } from "react"

import styles from './CustomTitle.module.scss'

interface IProps {
    children: ReactNode;
    className?: string;
    as?: 'h1' | 'h2' | 'h3' | 'h4';
}

export const CustomTitle: FC<IProps> = ({ children, className, as = 'h1' }) => {
    const Component: ElementType = as;

    return <Component className={classNames(styles.root, styles[as], className)}>
        {children}
    </Component>
}