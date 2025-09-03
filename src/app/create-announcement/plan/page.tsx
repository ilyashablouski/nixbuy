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
import { addInventoryItems, addEmptyInventoryItems } from '@/api/products/inventory';
import { BackgroundSubstrate } from '@/components/BackgroundSubstrate';
import { CustomButton } from '@/components/CustomButton';
import { CustomTitle } from '@/components/CustomTitle';
import { PayBalanceModal } from '@/components/PayBalanceModal';
import { Portal } from '@/components/Portal';
import { RESPONSE_MESSAGES } from '@/constants/RESPONSE_MESSAGES';
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import { selectAnnouncementData, setAnnouncementData, setChosenPlan } from '@/store/slices/announcement/announcementSlice';

export default function Plan() {
  const [plan, setPlan] = useState<IPlanOption>({ title: "free", price: 0, id: 0 });
  const [prices, setPrices] = useState<IPlanPrice[] | []>([]);
  const [isBalanceOpened, setIsBalanceOpened] = useState<boolean>(false);
  const [isCreating, setIsCreating] = useState<boolean>(false);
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
    if (isCreating) return;
    
    dispatch(setChosenPlan(plan));

    if (plan.title === "free") {
      onCreateFreeAnnouncement();
    } else {
      setIsBalanceOpened(true);
    }
  }

  const getPlanPricing = async () => {
    try {
      const { data } = await getPricing();
      const prices = data?.data;
      if (prices?.length) {
        const newPrices = prices.map((price: any) => {
          return {
            ...price,
            comment: price.comment.split("<br>"),
          }
        });
        setPrices(newPrices);
      }
    } catch (e) {
      toast.error(RESPONSE_MESSAGES.unknownError);
      console.error(RESPONSE_MESSAGES.unknownError, e);
    }
  }

  const onCreateFreeAnnouncement = async () => {
    if (isCreating) return;
    setIsCreating(true);
    
    try {
      const {
        data: { accessToken },
      } = await getServerToken();

      const { data } = await createAnnouncement(announcementData!, true, accessToken);
      const productId = data?.data?.product?.id;
      
      if (productId) {
        // Add inventory items
        if (announcementData!.autoDelivery && announcementData!.inventory && announcementData!.inventory.length > 0) {
          const validInventoryItems = announcementData!.inventory.filter(item => item.trim() !== '');
          if (validInventoryItems.length > 0) {
            await addInventoryItems(productId, validInventoryItems, accessToken);
          }
        } else if (!announcementData!.autoDelivery) {
          const stockQuantity = announcementData!.stockQuantity;
          if (stockQuantity && stockQuantity > 0) {
            await addEmptyInventoryItems(productId, stockQuantity, accessToken);
          }
        }

        dispatch(setAnnouncementData(null));
        router.push(`/announcement/${productId}`);
        toast.success(RESPONSE_MESSAGES.announcementCreated);
      }
    } catch (e: any) {
      const message = e.response.data.message || RESPONSE_MESSAGES.unknownError;
      toast.error(message);
      console.error(message, e);
    } finally {
      setIsCreating(false);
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
                onChange={() => setPlan({ title: comment[0], price, id })}
                checked={plan.title === comment[0]}
                value={comment[0] || ""}
                name="plan"
                title={comment[0]}
                price={`${price} ₽`}
              >
                {comment.map((text, ind) => {
                  if (ind !== 0) {
                    return (
                      <div key={text} className={styles.plansTips}>
                        <div><span>{text}</span></div>
                      </div>
                    )
                  }
                })}
              </PlanCard>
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
              isDisabled={isCreating}
            >
              Назад
            </CustomButton>
            <CustomButton
              type="button"
              theme="tertiary"
              onClick={handleApply}
              isDisabled={isCreating}
              className={styles.btn}
            >
              {isCreating ? 'Создание...' : getApplyBtnText()}
            </CustomButton>
          </div>
          {isBalanceOpened && (
            <Portal>
              <BackgroundSubstrate className={styles.modalBg}>
                <PayBalanceModal onClose={() => setIsBalanceOpened(false)} />
              </BackgroundSubstrate>
            </Portal>
          )}
        </div>
      </div>
    </main>
  )
}