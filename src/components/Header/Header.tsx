import Link from "next/link"

import { WidthWrapper } from "../WidthWrapper";
import { Navigation } from "./components/Navigation";
import styles from './Header.module.scss'
import { CustomLink } from "../CustomLink";

import LogoIcon from '@/assets/icons/LogoIcon.svg';

export const Header = () => {
    return <header className={styles.root}>
        <WidthWrapper className={styles.wrapper}>
            <div className={styles.leftWrapper}>
                <Link href='/' className={styles.logoLink}>
                    <LogoIcon />
                </Link>
                <Navigation />
            </div>
            <div>
                <CustomLink href='/create-announcement' theme='primary'>Подать объявление</CustomLink>
            </div>
        </WidthWrapper>
    </header>
}