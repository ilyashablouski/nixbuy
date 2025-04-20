'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { Auth } from '../Auth';
import { BackgroundSubstrate } from '../BackgroundSubstrate';
import { CustomButton } from '../CustomButton';
import { Portal } from '../Portal';
import { WidthWrapper } from '../WidthWrapper';
import { MobileNav } from './components/MobileNav';
import { Navigation } from './components/Navigation';
import { UserMenu } from './components/UserMenu';
import styles from './Header.module.scss';
import { useAuthCheck } from '@/hooks/useAuthCheck';
import useWindowWidth from '@/hooks/useWindowWidth';
import { useAppSelector } from '@/store/hooks/hooks';
import { selectIsUserAuth } from '@/store/slices/auth/isUserAuthSlice';

import CloseIcon from '@/assets/icons/CloseIcon.svg';
import LogoIcon from '@/assets/icons/LogoIcon.svg';

export const Header = () => {
  useAuthCheck();
  
  const [isPortalOpen, setIsPortalOpen] = useState(false);

  const isAuth = useAppSelector(selectIsUserAuth);

  const windowWidth = useWindowWidth();
  const router = useRouter();

  const onBtnClick = () => {
    setIsPortalOpen(!isPortalOpen);
  };

  const closePortalHandler = () => {
    setIsPortalOpen(false);
  };

  const handleGoAnnouncement = () => {
    if (isAuth) {
      router.push('/create-announcement');
    } else {
      setIsPortalOpen(true);
    }
  };

  return (
    <header className={styles.root}>
      <WidthWrapper className={styles.wrapper}>
        <div className={styles.leftWrapper}>
          <Link href="/" className={styles.logoLink}>
            <LogoIcon className={styles.logo} />
          </Link>
          <Navigation />
        </div>
        <div className={styles.rightWrapper}>
          <div>
            {isAuth ? (
              <UserMenu />
            ) : (
              <>
                {windowWidth && !isPortalOpen && (
                  <CustomButton
                    theme={windowWidth > 768 - 0.2 ? 'secondary' : 'outline'}
                    className={styles.logInBtn}
                    onClick={onBtnClick}
                  >
                    Войти
                  </CustomButton>
                )}
                {windowWidth && isPortalOpen && (
                  <CustomButton
                    theme="imageOutline"
                    className={styles.closeBtn}
                    onClick={closePortalHandler}
                  >
                    <CloseIcon className={styles.closeIcon} />
                  </CustomButton>
                )}
                {isPortalOpen && (
                  <Portal>
                    <BackgroundSubstrate className={styles.modal}>
                      <Auth onClose={closePortalHandler} />
                    </BackgroundSubstrate>
                  </Portal>
                )}
              </>
            )}
          </div>
          {!isPortalOpen && <CustomButton
            theme="primary"
            className={styles.createAnnouncementLink}
            onClick={handleGoAnnouncement}
          >
            Подать объявление
          </CustomButton>}
        </div>
        <MobileNav />
      </WidthWrapper>
    </header>
  );
};
