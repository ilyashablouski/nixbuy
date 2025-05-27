'use client';

import { PAYMENT_PATHS } from '@/components/Payment/components/constants/PAYMENT_PATHS';
import FillBalanceForm from '@/components/Payment/components/FillBalanceForm';
import PaidSuccessfullyForm from '@/components/Payment/components/PaidSuccessfullyForm';
import PaymentForm from '@/components/Payment/components/PaymentForm';
import { useAppSelector } from '@/store/hooks/hooks';
import { currentPaymentPath } from '@/store/slices/payments/paymentsSlice';

const SwitchPaymentPath = () => {
  const paymentPath = useAppSelector(currentPaymentPath);

  switch (paymentPath) {
    case PAYMENT_PATHS.payment:
      return <PaymentForm />;
    case PAYMENT_PATHS.fillBalance:
      return <FillBalanceForm />;
    case PAYMENT_PATHS.paidSuccessfully:
      return <PaidSuccessfullyForm />;
  }
};

export default SwitchPaymentPath;
