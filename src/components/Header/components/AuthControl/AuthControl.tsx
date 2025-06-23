'use client';

import { useRouter } from 'next/navigation';

import styles from './AuthControl.module.scss';
import { UserMenu } from '../UserMenu';
import { CustomButton } from '@/components/CustomButton';
import useWindowWidth from '@/hooks/useWindowWidth';
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import { isAuthPortal, resetAuthPath, setIsAuthPortal } from '@/store/slices/auth/authSlice';
import { selectIsUserAuth } from '@/store/slices/auth/isUserAuthSlice';
import { resetRecoveryPassword } from '@/store/slices/auth/recoveryPasswordSlice';
import {
  isPaymentPortal,
  resetPaymentPath,
  setIsPaymentPortal,
} from '@/store/slices/payments/paymentsSlice';

import CloseIcon from '@/assets/icons/CloseIcon.svg';

export const AuthControl = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const isAuth = useAppSelector(selectIsUserAuth);
  const isAuthPortalOpen = useAppSelector(isAuthPortal);
  const isPaymentPortalOpen = useAppSelector(isPaymentPortal);
  const isAnyModalOpen = isAuthPortalOpen || isPaymentPortalOpen;

  const windowWidth = useWindowWidth();

  const onBtnClick = () => {
    dispatch(setIsAuthPortal(true));
  };

  const closeAuthPortalHandler = () => {
    dispatch(resetAuthPath());
    dispatch(resetRecoveryPassword());
    dispatch(setIsAuthPortal(false));
  };

  const closePaymentPortalHandler = () => {
    dispatch(resetPaymentPath());
    dispatch(setIsPaymentPortal(false));
  };

  const closeModalHandler = () => {
    if (isAuthPortalOpen) {
      closeAuthPortalHandler();
    }
    if (isPaymentPortalOpen) {
      closePaymentPortalHandler();
    }
  };

  const handleGoAnnouncement = () => {
    if (isAuth) {
      router.push('/create-announcement');
    } else {
      dispatch(setIsAuthPortal(true));
    }
  };

  return (
    <div className={styles.root}>
      <div className={styles.rightWrapper}>
        {isAuth && !isAnyModalOpen ? (
          <UserMenu />
        ) : (
          <>
            {windowWidth && !isAnyModalOpen && (
              <CustomButton
                theme={windowWidth > 768 - 0.2 ? 'secondary' : 'outline'}
                className={styles.logInBtn}
                onClick={onBtnClick}
              >
                Войти
              </CustomButton>
            )}
            {windowWidth && isAnyModalOpen && (
              <CustomButton theme="imageOutline" className={styles.closeBtn} onClick={closeModalHandler}>
                <CloseIcon className={styles.closeIcon} />
              </CustomButton>
            )}
          </>
        )}
        {windowWidth && windowWidth > 768 - 0.2 && !isAnyModalOpen && (
          <CustomButton
            theme="primary"
            className={styles.createAnnouncementLink}
            onClick={handleGoAnnouncement}
          >
            Подать объявление
          </CustomButton>
        )}
      </div>
    </div>
  );
};
