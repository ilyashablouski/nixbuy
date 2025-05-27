"use client"
import { usePathname } from 'next/navigation';

import { CustomLink } from '../CustomLink'
import { WidthWrapper } from '../WidthWrapper'
import { Copyright } from './components/Copyright'
import { Nav } from './components/Nav'
import { PaymentSystems } from './components/PaymentSystems'
import { Socials } from './components/Socials'
import styles from './Footer.module.scss'

export const Footer = () => {
    const pathname = usePathname(); 
    const isChatPage = pathname?.startsWith('/chat');
    const footerClassName = `${styles.root} ${isChatPage ? styles.hideOnMobileChat : ''}`;

    return <footer className={footerClassName}>
        <WidthWrapper className={styles.wrapper}>
            <div className={styles.topWrapper}>
                <Socials />
                <PaymentSystems />
                <Nav />
            </div>
            <div className={styles.bottomWrapper}>
                <Copyright />
                <div className={styles.linksWrapper}>
                    <CustomLink href='/documents/privacy-policy.pdf' className={styles.link}>Политика конфиденциальности</CustomLink>
                    <CustomLink href='/documents/user-agreement.pdf' className={styles.link}>Пользовательское соглашение</CustomLink>
                    <CustomLink href='/documents/refund.pdf' theme='underlineLink' className={styles.link}>Возврат средств</CustomLink>
                </div>
            </div>
        </WidthWrapper>
    </footer>
};
