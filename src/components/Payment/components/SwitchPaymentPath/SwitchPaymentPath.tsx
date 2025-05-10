'use client';

import { FC } from 'react';

import { PAYMENT_PATHS } from '@/components/Payment/components/constants/PAYMENT_PATHS';
import FillBalanceForm from '@/components/Payment/components/FillBalanceForm';
import PaymentForm from '@/components/Payment/components/PaymentForm';
import { useAppSelector } from '@/store/hooks/hooks';
import { currentPaymentPath } from '@/store/slices/payments/paymentsSlice';

interface SwitchPaymentPathProps {
  onClose: () => void;
}

const SwitchPaymentPath: FC<SwitchPaymentPathProps> = ({ onClose }) => {
  const paymentPath = useAppSelector(currentPaymentPath);

  switch (paymentPath) {
    case PAYMENT_PATHS.payment:
      return <PaymentForm />;
    case PAYMENT_PATHS.fillBalance:
      return <FillBalanceForm />;
    // case PAYMENT_PATHS.withNoMoneySteps.fillTheBalance:
    //   return <FillTheBalanceForm />;
    // case PAYMENT_PATHS.paidSuccessfully:
    //   return <PaidSuccessfullyForm />;
  }
};

export default SwitchPaymentPath;
