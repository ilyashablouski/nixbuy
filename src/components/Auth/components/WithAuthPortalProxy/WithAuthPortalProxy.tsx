import { FC, ReactNode } from 'react';

import { Auth } from '@/components/Auth';
import { BackgroundSubstrate } from '@/components/BackgroundSubstrate';
import { Portal } from '@/components/Portal';
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import { isAuthPortal, setIsAuthPortal } from '@/store/slices/auth/authSlice';

interface IWithAuthPortalProxy {
  children: ReactNode;
}

export const WithAuthPortalProxy: FC<IWithAuthPortalProxy> = ({ children }) => {
  const dispatch = useAppDispatch();
  const isAuthPortalOpen = useAppSelector(isAuthPortal);

  console.log('[AUTH-PORTAL]', { isAuthPortalOpen });

  const closeAuthPortalHandler = () => {
    dispatch(setIsAuthPortal(false));
  };

  return (
    <>
      {children}
      {isAuthPortalOpen ? (
        <Portal>
          <BackgroundSubstrate>
            <Auth onClose={closeAuthPortalHandler} />
          </BackgroundSubstrate>
        </Portal>
      ) : null}
    </>
  );
};
