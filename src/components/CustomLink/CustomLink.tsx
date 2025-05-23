import classNames from "classnames";
import Link from "next/link"
import { FC, ReactNode } from "react"

import styles from './CustomLink.module.scss'

interface IProps {
    children: ReactNode;
    href: string;
    theme?: 'primary' | 'secondary' | 'underlineLink';
    className?: string;
    target?: '_self' | '_blank' | '_parent' | '_top';
}

export const CustomLink: FC<IProps> = ({ children, href, theme, className, target }) => {
    const isPdf = href.endsWith('.pdf');
    const linkTarget = target ?? (isPdf ? '_blank' : undefined);
    const linkRel = isPdf && linkTarget === '_blank' ? 'noopener noreferrer' : undefined;
    return <Link
        href={href}
        className={classNames(styles.root, { [styles[theme ?? '']]: theme }, className)}
        target={target}
        rel={linkRel}
    >
        {children}
    </Link>
}