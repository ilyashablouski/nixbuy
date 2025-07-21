'use client';
import { usePathname } from 'next/navigation';

import { CustomLink } from '../CustomLink';
import { WidthWrapper } from '../WidthWrapper';
import { Copyright } from './components/Copyright';
import { Nav } from './components/Nav';
import { PaymentSystems } from './components/PaymentSystems';
import { Socials } from './components/Socials';
import styles from './Footer.module.scss';
import { CustomParagraph } from '@/components/CustomParagraph';

export const Footer = () => {
  const pathname = usePathname();
  const isChatPage = pathname?.startsWith('/chat');
  const footerClassName = `${styles.root} ${isChatPage ? styles.hideOnMobileChat : ''}`;

  return (
    <footer className={footerClassName}>
      <WidthWrapper className={styles.wrapper}>
        <div className={styles.topWrapper}>
          <Socials />
          <PaymentSystems />
          <Nav />
        </div>
        <div className={styles.bottomWrapper}>
          <div className={styles.aboutWrapper}>
            <CustomParagraph as="b5" className={''}>
              ОсОО «Альянс Торг Компани» Адрес компании: Кыргызская Республика, Бишкек, Октябрьский район,
              7-мкр., ул. Безымянная, д. 37/2 Номер ОГРН: 310076-3301-ООО ИНН: 9909710244
            </CustomParagraph>
            <Copyright />
          </div>

          <div className={styles.linksWrapper}>
            <CustomLink href="/documents/privacy-policy.pdf" className={styles.link}>
              Политика конфиденциальности
            </CustomLink>
            <CustomLink href="/documents/user-agreement.pdf" className={styles.link}>
              Пользовательское соглашение
            </CustomLink>
            <CustomLink href="/documents/refund.pdf" theme="underlineLink" className={styles.link}>
              Возврат средств
            </CustomLink>
          </div>
        </div>
      </WidthWrapper>
    </footer>
  );
};
