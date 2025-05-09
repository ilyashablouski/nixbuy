'use client';

import { FC, ReactNode, useRef } from 'react';
import { Provider } from 'react-redux';

import { WithAuthPortalProxy } from '@/components/Auth/components/WithAuthPortalProxy';
import WithPaymentModalProxy from '@/components/Payment/components/WithPaymentModalProxy';
import { AppStore, makeStore } from '@/store';

interface IProps {
  children: ReactNode;
}

const StoreProvider: FC<IProps> = ({ children }) => {
  const storeRef = useRef<AppStore>(undefined);

  if (!storeRef.current) {
    storeRef.current = makeStore();
  }

  return (
    <Provider store={storeRef.current}>
      <WithAuthPortalProxy>{children}</WithAuthPortalProxy>
      <WithPaymentModalProxy>{children}</WithPaymentModalProxy>
    </Provider>
  );
};

export default StoreProvider;
