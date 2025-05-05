"use client";

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';

import { PlanCard } from './components/PlanCard';
import styles from './Plan.module.scss';
import { IPlanOption, IPlanPrice } from '../types';
import { getServerToken } from '@/api';
import { createAnnouncement } from '@/api/announcement/announcement';
import { getPricing } from '@/api/pricing/pricing';
import { BackgroundSubstrate } from '@/components/BackgroundSubstrate';
import { CustomButton } from '@/components/CustomButton';
import { CustomTitle } from '@/components/CustomTitle';
import { PayChooseModal } from '@/components/PayChooseModal/PayChooseModal';
import { Portal } from '@/components/Portal';
import { RESPONSE_MESSAGES } from '@/constants/RESPONSE_MESSAGES';
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import { selectAnnouncementData, setAnnouncementData, setChosenPlan } from '@/store/slices/announcement/announcementSlice';

export default function Plan() {
  const [plan, setPlan] = useState<IPlanOption>({ title: "free", price: 0, id: 0 });
  const [prices, setPrices] = useState<IPlanPrice[] | []>([]);
  const [isPayOpened, setIsPayOpened] = useState<boolean>(false);
  const router = useRouter();
  const dispatch = useAppDispatch();

  const announcementData = useAppSelector(selectAnnouncementData);

  useEffect(() => {
    getPlanPricing();
  }, []);

  const getApplyBtnText = () => {
    return plan.title === "free" ? "Опубликовать" : "Оплатить тариф"
  }

  const handleApply = () => {
    const isFree = plan.title === "free";
    dispatch(setChosenPlan(plan))

    onCreateAnnouncement(isFree);

    // setIsPayOpened(true)
  }

  const getPlanPricing = async () => {
    try {
      const { data } = await getPricing();
      const prices = data?.data;
      if (prices?.length) {
        setPrices(prices);
      }
    } catch (e) {
      toast.error(RESPONSE_MESSAGES.unknownError);
      console.error(RESPONSE_MESSAGES.unknownError, e);
    }
  }

  const onCreateAnnouncement = async (isFree = true) => {
    try {
      const {
        data: { accessToken },
      } = await getServerToken();

      const pricingId = plan.id && plan.id;

      const annData = {
        ...announcementData!,
        pricingId
      };

      const { data } = await createAnnouncement(annData, isFree, accessToken);
      const productId = data?.data?.product?.id;
      if (productId) {
        dispatch(setAnnouncementData(null));
        router.push(`/announcement/${productId}`);
        toast.success(RESPONSE_MESSAGES.announcementCreated);
      }
    } catch (e) {
      toast.error(RESPONSE_MESSAGES.unknownError);
      console.error(RESPONSE_MESSAGES.unknownError, e);
    }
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
            {prices.map(({ id, comment, price }) => (
              <PlanCard
                key={id}
                onChange={() => setPlan({ title: comment, price, id })}
                checked={plan.title === comment}
                value={comment || ""}
                name="plan"
                title={comment}
                price={`${price} ₽`}
              />
            ))}
            <PlanCard
              onChange={() => setPlan({ title: "free", price: 0, id: 0 })}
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