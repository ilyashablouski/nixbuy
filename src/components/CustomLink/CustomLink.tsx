import classNames from "classnames";
import Link from "next/link"
import { FC, ReactNode } from "react"

import styles from './CustomLink.module.scss'

interface IProps {
    children: ReactNode;
    href: string;
    theme?: 'primary'
}

export const CustomLink: FC<IProps> = ({ children, href, theme }) => {
    return <Link
        href={href}
        className={classNames(styles.root, { [styles[theme ?? '']]: theme })}>
        {children}
    </Link>
}