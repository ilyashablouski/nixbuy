"use client";

import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { PlanCard } from './components/PlanCard';
import styles from './Plan.module.scss';
import { IPlanOption } from '../types';
import { createFreeAnnouncement } from '@/api/announcement/announcement';
import { BackgroundSubstrate } from '@/components/BackgroundSubstrate';
import { CustomButton } from '@/components/CustomButton';
import { CustomTitle } from '@/components/CustomTitle';
import { PayChooseModal } from '@/components/PayChooseModal/PayChooseModal';
import { Portal } from '@/components/Portal';
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import { selectAnnouncementData, setAnnouncementData, setChosenPlan } from '@/store/slices/announcement/announcementSlice';

export default function Plan() {
    const [plan, setPlan] = useState<IPlanOption>({ title: "free", price: "0"});
    const [isPayOpened, setIsPayOpened] = useState<boolean>(false);
    const router = useRouter();
    const dispatch = useAppDispatch();

    const announcementData = useAppSelector(selectAnnouncementData);

    const getApplyBtnText = () => {
        return plan.title === "free" ? "Опубликовать" : "Оплатить тариф"
    }

    const handleApply = () => {
        if (plan.title === "free") {
            onCreateFree();
            return;
        }

        dispatch(setChosenPlan(plan))
        setIsPayOpened(true)
    }

    const onCreateFree = async () => {
      const { data } = await createFreeAnnouncement(announcementData!);
      console.log(data)
      dispatch(setAnnouncementData(null));
    }

    return (
        <main>
            <div className={styles.content}>
                <CustomTitle as="h1" className={styles.pageTitle}>
                    Подача объявления
                </CustomTitle>
                <div className={styles.plans}>
                    <CustomTitle as="h4" className={styles.plansTitle}>
                        Выбор тарифа
                    </CustomTitle>
                    <div className={styles.plansList}>
                        <PlanCard
                            onChange={() => setPlan({ title: "3 days", price: "20"})}
                            checked={plan.title === "3 days"}
                            value="3 days"
                            name="plan"
                            title="3 дня"
                            price="20 ₽"
                        >
                            <div className={styles.plansTips}>
                                <div>⤴️ <span>Поднятие каждый день</span></div>
                                <div>🔥 <span>Выделение цветом</span></div>
                            </div>
                        </PlanCard>
                        <PlanCard
                            onChange={() => setPlan({ title: "7 days", price: "30"})}
                            checked={plan.title === "7 days"}
                            value="7 days"
                            name="plan"
                            title="7 дней"
                            price="30 ₽"
                        >
                            <div className={styles.plansTips}>
                                <div>⤴️ <span>Поднятие каждый день</span></div>
                                <div>🔥 <span>Выделение цветом</span></div>
                            </div>
                        </PlanCard>
                        <PlanCard
                            onChange={() => setPlan({ title: "1 top", price: "50"})}
                            checked={plan.title === "1 top"}
                            value="1 top"
                            name="plan"
                            title="Закрепление на первом месте на 3 дня"
                            price="50 ₽"
                        />
                        <PlanCard
                            onChange={() => setPlan({ title: "free", price: "0"})}
                            checked={plan.title === "free"}
                            value="free"
                            name="plan"
                            title="Без тарифа"
                            price="Бесплатно"
                        >
                            <div className={styles.plansTips}>
                                <div>⚠️<span> Публикация без продвижения</span></div>
                            </div>
                        </PlanCard>
                    </div>
                    <div className={styles.plansButtons}>
                        <CustomButton
                            type="button"
                            theme="outline2"
                            onClick={() => router.back()}
                            className={styles.btn}
                        >
                            Назад
                        </CustomButton>
                        <CustomButton
                            type="button"
                            theme="tertiary"
                            onClick={handleApply}
                            className={styles.btn}
                        >
                            {getApplyBtnText()}
                        </CustomButton>
                    </div>
                    {isPayOpened && (
                        <Portal>
                            <BackgroundSubstrate className={styles.modalBg}>
                                <PayChooseModal onClose={() => setIsPayOpened(false)} />
                            </BackgroundSubstrate>
                        </Portal>
                    )}
                </div>
            </div>
        </main>
    )
}