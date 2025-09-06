
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'react-toastify';

import styles from './PayBalanceModal.module.scss'
import { PayChooseModal } from '../PayChooseModal/PayChooseModal';
import { getServerToken } from '@/api';
import { createAnnouncement } from '@/api/announcement/announcement';
import { addInventoryItems, addEmptyInventoryItems } from '@/api/products/inventory';
import { BackgroundSubstrate } from '@/components/BackgroundSubstrate';
import { CustomButton } from '@/components/CustomButton';
import { CustomTitle } from '@/components/CustomTitle';
import { PayInfoLabel } from '@/components/PayInfoLabel';
import { Portal } from '@/components/Portal';
import { RESPONSE_MESSAGES } from '@/constants/RESPONSE_MESSAGES';
import useWindowWidth from "@/hooks/useWindowWidth";
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import { selectAnnouncementData, selectChosenPlan, setAnnouncementData } from '@/store/slices/announcement/announcementSlice';
import { authedUser } from '@/store/slices/user/userSlice';

import CloseIcon from "@/assets/icons/CloseIcon.svg";
import LogoIcon from "@/assets/icons/LogoIcon.svg";

interface IProps {
  onClose: () => void;
}

export const PayBalanceModal = ({ onClose }: IProps) => {
  const windowWidth = useWindowWidth();
  const chosenPlan = useAppSelector(selectChosenPlan);
  const announcementData = useAppSelector(selectAnnouncementData);
  const user = useAppSelector(authedUser);
  const dispatch = useAppDispatch();
  const router = useRouter();

  const [isPayChooseOpened, setIsPayChooseOpened] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const enoughMoney = user!.balance >= chosenPlan!.price;
  const diff = chosenPlan!.price - user!.balance;

  const onCreatePaidAnnouncement = async () => {
    try {
      setIsLoading(true);
      const {
        data: { accessToken },
      } = await getServerToken();

      const pricingId = chosenPlan?.id && chosenPlan.id;

      const annData = {
        ...announcementData!,
        pricingId
      };

      const { data } = await createAnnouncement(annData, false, accessToken);
      const productId = data?.data?.product?.id;
      
      if (productId) {
        // Add inventory items if auto-delivery is enabled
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
        onClose();
        router.push(`/announcement/${productId}`);
        toast.success(RESPONSE_MESSAGES.announcementCreated);
      }
    } catch (e) {
      toast.error(RESPONSE_MESSAGES.unknownError);
      console.error(RESPONSE_MESSAGES.unknownError, e);
    } finally {
      setIsLoading(false);
    }
  }

  const handleChoosePay = () => {
    setIsPayChooseOpened(true);
  }

  const renderModalHeader = () => {
    if (windowWidth) {
      if (windowWidth > 768 - 0.2) {
        return (
          <CustomButton
            theme="imageOutline"
            className={styles.closeBtn}
            isDisabled={isLoading}
            onClick={onClose}
          >
            <CloseIcon className={styles.closeIcon} />
          </CustomButton>
        )
      }

      return (
        <div className={styles.header}>
          <Link href="/" className={styles.logoLink}>
            <LogoIcon className={styles.logo} />
          </Link>
          <CustomButton
            theme="imageOutline"
            className={styles.closeBtn}
            isDisabled={isLoading}
            onClick={onClose}
          >
            <CloseIcon className={styles.closeIcon} />
          </CustomButton>
        </div>
      )
    }
  }

  return (
    <div className={styles.root}>
      {renderModalHeader()}
      <div className={styles.modalContainer}>
        <div>
          <CustomTitle as="h4" className={styles.modalTitle}>
            Оплата тарифа с баланса
          </CustomTitle>
          <div className={styles.modalInfo}>
            <p>На балансе:</p>
            {enoughMoney ?
              <span className={styles.modalSuccess}>{user?.balance} ₽</span> :
              <span className={styles.modalError}>не хватает {diff} ₽</span>
            }
          </div>
          <div className={styles.modalFooter}>
            <PayInfoLabel title="К оплате" sum={chosenPlan?.price} />
            {enoughMoney ? (
              <CustomButton
                type="button"
                theme="tertiary"
                className={styles.applyBtn}
                isDisabled={isLoading}
                onClick={onCreatePaidAnnouncement}
              >
                Оплатить с баланса
              </CustomButton>
            ) : (
              <>
                <CustomButton
                  type="button"
                  theme="tertiary"
                  className={styles.applyBtn}
                >
                  Пополнить кошелек
                </CustomButton>
                <CustomButton
                  type="button"
                  theme="outline2"
                  className={styles.applyBtn}
                  onClick={handleChoosePay}
                >
                  Выбрать другой способ оплаты
                </CustomButton>
              </>
            )}
          </div>
        </div>
      </div>
      {isPayChooseOpened && (
        <Portal>
          <BackgroundSubstrate className={styles.modalBg}>
            <PayChooseModal onClose={() => setIsPayChooseOpened(false)} />
          </BackgroundSubstrate>
        </Portal>
      )}
    </div>
  )
}