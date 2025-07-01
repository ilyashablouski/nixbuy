'use client';
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';

import { TopUpWallet } from './components/TopUpWallet';
import { WithdrawWallet } from './components/WithdrawWallet';
import styles from './Finances.module.scss';
import { TPaymentTypes } from './types';
import { getPaymentMethods } from '../api/payment/payment';
import { getServerToken } from '@/api';
import { CustomCaption } from '@/components/CustomCaption';
import { CustomTabs } from '@/components/CustomTabs';
import { CustomTitle } from '@/components/CustomTitle';
import { UserAvatar } from '@/components/UserAvatar';
import { RESPONSE_MESSAGES } from '@/constants/RESPONSE_MESSAGES';
import { useAppSelector } from '@/store/hooks/hooks';
import { authedUser, selectUserBalance } from '@/store/slices/user/userSlice';
import { getDayOfDate, getTransformedMonth, getYear } from '@/utils/dates';

export default function Finances() {
  const user = useAppSelector(authedUser);
  const userBalance = useAppSelector(selectUserBalance);

  const [activeTab, setActiveTab] = useState<TPaymentTypes | string>('top-up');
  const [topUpMethods, setTopUpMethods] = useState([]);
  const [withdrawMethods, setWithdrawMethods] = useState([]);

  useEffect(() => {
    getMethods(activeTab as TPaymentTypes);
  }, [activeTab]);

  const getMethods = async (tab: TPaymentTypes) => {
    try {
      const {
        data: { accessToken },
      } = await getServerToken();

      if (tab === "top-up") {
        const { data } = await getPaymentMethods("payment", accessToken);
        setTopUpMethods(data.data);

      } else if (tab === "withdraw") {
        const { data } = await getPaymentMethods("payout", accessToken);
        setWithdrawMethods(data.data);
      }
    } catch {
      toast.error(RESPONSE_MESSAGES.unknownError);
    }
  }

  const getUserCreateDate = (date: string) => {
    const day = getDayOfDate(date);
    const year = getYear(date);
    const transformedMonth = getTransformedMonth(date);

    return `С ${day} ${transformedMonth} ${year}`;
  };

  if (!topUpMethods.length && !withdrawMethods.length) {
    return null
  }

  return (
    <main>
      <div className={styles.content}>
        <CustomTitle as="h1" className={styles.pageTitle}>
          Финансы
        </CustomTitle>
        <div className={styles.finances}>
          <div className={styles.balanceInfo}>
            <div className={styles.userInfo}>
              <UserAvatar userImg={user?.avatar} userName={user?.name || "Nix Com"} radius={48} />
              <div>
                <CustomCaption as="c2">{user?.name}</CustomCaption>
                {user?.createdAt && (
                  <div className={styles.userData}>{getUserCreateDate(user?.createdAt)}</div>
                )}
              </div>
            </div>
            <div className={styles.balanceBlock}>
              <div className={styles.balanceContent}>
                <p className={styles.balanceContentTitle}>Баланс</p>
                <CustomTitle as="h2" className={styles.balanceNumber}>
                  {userBalance || 0} RUB
                </CustomTitle>
              </div>
            </div>
          </div>
          <div>
            <div className={styles.tabs}>
              <CustomTabs
                tabs={[
                  {
                    id: 'top-up',
                    name: 'Пополнение',
                  },
                  {
                    id: 'withdraw',
                    name: 'Вывод',
                  },
                ]}
                theme={activeTab === 'top-up' ? 'green' : 'yellow'}
                activeTab={activeTab}
                setActiveTabHandler={setActiveTab}
              />
            </div>
            {activeTab === 'top-up' ?
              <TopUpWallet methods={topUpMethods} /> :
              <WithdrawWallet methods={withdrawMethods} />
            }
          </div>
        </div>
      </div>
    </main>
  );
}
