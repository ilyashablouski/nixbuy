"use client";

import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { PlanCard } from './components/PlanCard';
import styles from './Plan.module.scss';
import { BackgroundSubstrate } from '@/components/BackgroundSubstrate';
import { CustomButton } from '@/components/CustomButton';
import { CustomTitle } from '@/components/CustomTitle';
import { PayChooseModal } from '@/components/PayChooseModal/PayChooseModal';
import { Portal } from '@/components/Portal';

export default function Plan() {
    const [plan, setPlan] = useState<string>("free");
    const [isPayOpened, setIsPayOpened] = useState<boolean>(false);
    const router = useRouter();

    const getApplyBtnText = () => {
        return plan === "free" ? "Опубликовать" : "Оплатить тариф"
    }

    const handleApply = () => {
        if (plan === "free") {
            return;
        }

        setIsPayOpened(true)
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
                            onChange={() => setPlan("3 days")}
                            checked={plan === "3 days"}
                            value="3 days"
                            name="plan"
                            title="3 дня"
                            price="20 руб."
                        >
                            <div className={styles.plansTips}>
                                <div>⤴️ <span>Поднятие каждый день</span></div>
                                <div>🔥 <span>Выделение цветом</span></div>
                            </div>
                        </PlanCard>
                        <PlanCard
                            onChange={() => setPlan("7 days")}
                            checked={plan === "7 days"}
                            value="7 days"
                            name="plan"
                            title="7 дней"
                            price="30 руб."
                        >
                            <div className={styles.plansTips}>
                                <div>⤴️ <span>Поднятие каждый день</span></div>
                                <div>🔥 <span>Выделение цветом</span></div>
                            </div>
                        </PlanCard>
                        <PlanCard
                            onChange={() => setPlan("1 top")}
                            checked={plan === "1 top"}
                            value="1 top"
                            name="plan"
                            title="Закрепление на первом месте на 3 дня"
                            price="50 руб."
                        />
                        <PlanCard
                            onChange={() => setPlan("free")}
                            checked={plan === "free"}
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