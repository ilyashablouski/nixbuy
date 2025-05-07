import { FC, ReactNode } from 'react';

import { BackgroundSubstrate } from '@/components/BackgroundSubstrate';
import { Portal } from '@/components/Portal';
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import { isPaymentPortal, setIsPaymentPortal } from '@/store/slices/payments/paymentsSlice';

interface IWithPaymentPortalProxy {
  children: ReactNode;
}

const WithPaymentPortalProxy: FC<IWithPaymentPortalProxy> = ({ children }) => {
  const dispatch = useAppDispatch();
  const isPaymentPortalOpen = useAppSelector(isPaymentPortal);

  const closePaymentPortalHandler = () => {
    dispatch(setIsPaymentPortal(false));
  };

  return (
    <>
      {children}
      {isPaymentPortalOpen ? (
        <Portal>
          <BackgroundSubstrate>
            <h1>Payment Portal</h1>
          </BackgroundSubstrate>
        </Portal>
      ) : null}
    </>
  );
};

export default WithPaymentPortalProxy;
