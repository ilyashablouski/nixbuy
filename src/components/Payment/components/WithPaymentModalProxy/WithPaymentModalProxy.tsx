import { FC, ReactNode } from 'react';

import { BackgroundSubstrate } from '@/components/BackgroundSubstrate';
import { CustomButton } from '@/components/CustomButton';
import SwitchPaymentPath from '@/components/Payment/components/SwitchPaymentPath';
import { Portal } from '@/components/Portal';
import useWindowWidth from '@/hooks/useWindowWidth';
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import {
  isPaymentPortal,
  resetPaymentPath,
  setIsPaymentPortal,
} from '@/store/slices/payments/paymentsSlice';

import CloseIcon from '@/assets/icons/CloseIcon.svg';

import styles from '@/assets/styles/modules/modals.module.scss';

interface IWithPaymentPortalProxy {
  children: ReactNode;
}

const WithPaymentModalProxy: FC<IWithPaymentPortalProxy> = ({ children }) => {
  const dispatch = useAppDispatch();
  const isPaymentPortalOpen = useAppSelector(isPaymentPortal);
  const windowWidth = useWindowWidth();

  console.log('[PAYMENT-PORTAL]', { isPaymentPortalOpen });

  const onClose = () => {
    dispatch(setIsPaymentPortal(false));
    dispatch(resetPaymentPath());
  };

  return (
    <>
      {children}
      {isPaymentPortalOpen ? (
        <Portal>
          <BackgroundSubstrate>
            <div className={styles.root}>
              {windowWidth && windowWidth > 768 - 0.2 && (
                <CustomButton theme="imageOutline" className={styles.closeBtn} onClick={onClose}>
                  <CloseIcon className={styles.closeIcon} />
                </CustomButton>
              )}
              <SwitchPaymentPath />
            </div>
          </BackgroundSubstrate>
        </Portal>
      ) : null}
    </>
  );
};

export default WithPaymentModalProxy;
