"use client"
import { useState } from 'react';

import { TopUpWallet } from './components/TopUpWallet';
import { WithdrawWallet } from './components/WithdrawWallet';
import styles from './Finances.module.scss'
import { CustomCaption } from '@/components/CustomCaption';
import { CustomTabs } from '@/components/CustomTabs';
import { CustomTitle } from "@/components/CustomTitle";
import { UserAvatar } from '@/components/UserAvatar';
import { useAppSelector } from '@/store/hooks/hooks';
import { selectUser } from '@/store/slices/user/userSlice';
import { getDayOfDate, getTransformedMonth, getYear } from '@/utils/dates';

export default function Finances() {

  const user = useAppSelector(selectUser);

  const [activeTab, setActiveTab] = useState("top-up");

  const getUserCreateDate = (date: string) => {
    const day = getDayOfDate(date);
    const year = getYear(date);
    const transformedMonth = getTransformedMonth(date);

    return `С ${day} ${transformedMonth} ${year}`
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
              <UserAvatar userImg={user?.avatar} userName="Nix Com" radius={48} />
              <div>
                <CustomCaption as="c2">{user?.name}</CustomCaption>
                {user?.createdAt && (
                  <div className={styles.userData}>
                    {getUserCreateDate(user?.createdAt)}
                  </div>
                )}
              </div>
            </div>
            <div className={styles.balanceBlock}>
              <div className={styles.balanceContent}>
                <p className={styles.balanceContentTitle}>Баланс</p>
                <CustomTitle as="h2" className={styles.balanceNumber}>
                  {user?.balance || 0} RUB
                </CustomTitle>
              </div>
            </div>
          </div>
          <div>
            <div className={styles.tabs}>
              <CustomTabs
                tabs={[
                  {
                    id: "top-up",
                    name: "Пополнение",
                  },
                  {
                    id: "withdraw",
                    name: "Вывод",
                  },
                ]}
                theme={activeTab === "top-up" ? "green" : "yellow"}
                activeTab={activeTab}
                setActiveTabHandler={setActiveTab}
              />
            </div>
            {activeTab === "top-up" ? (
              <TopUpWallet />
            ) : (
              <WithdrawWallet />
            )}
          </div>
        </div>
      </div>
    </main>
  )
}