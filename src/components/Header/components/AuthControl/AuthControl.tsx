'use client';

import styles from './AuthControl.module.scss';
import { UserMenu } from '../UserMenu';
import { CustomButton } from '@/components/CustomButton';
import useWindowWidth from '@/hooks/useWindowWidth';
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import { isAuthPortal, resetAuthPath, setIsAuthPortal } from '@/store/slices/auth/authSlice';
import { selectIsUserAuth } from '@/store/slices/auth/isUserAuthSlice';
import { resetRecoveryPassword } from '@/store/slices/auth/recoveryPasswordSlice';

import CloseIcon from '@/assets/icons/CloseIcon.svg';

export const AuthControl = () => {
  const dispatch = useAppDispatch();
  const isAuth = useAppSelector(selectIsUserAuth);
  const isAuthPortalOpen = useAppSelector(isAuthPortal);

  const windowWidth = useWindowWidth();

  const onBtnClick = () => {
    dispatch(setIsAuthPortal(true));
  };

  const closeAuthPortalHandler = () => {
    dispatch(resetAuthPath());
    dispatch(resetRecoveryPassword());
    dispatch(setIsAuthPortal(false));
  };

  return (
    <div className={styles.root}>
      {isAuth && !isAuthPortalOpen ? (
        <UserMenu />
      ) : (
        <>
          {windowWidth && !isAuthPortalOpen && (
            <CustomButton
              theme={windowWidth > 768 - 0.2 ? 'secondary' : 'outline'}
              className={styles.logInBtn}
              onClick={onBtnClick}
            >
              Войти
            </CustomButton>
          )}
          {windowWidth && isAuthPortalOpen && (
            <CustomButton theme="imageOutline" className={styles.closeBtn} onClick={closeAuthPortalHandler}>
              <CloseIcon className={styles.closeIcon} />
            </CustomButton>
          )}
        </>
      )}
    </div>
  );
};
