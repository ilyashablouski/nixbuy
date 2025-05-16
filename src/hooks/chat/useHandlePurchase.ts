import dayjs from 'dayjs';
import { toast } from 'react-toastify';

import { formatDeadline } from '@/utils/dates';
import { formatPurchaseMessages } from '@/utils/messages';

import type { IAnnouncementInfo } from '@/app/create-announcement/types';

type SendSystemMessage = (buyerMessageText: string, sellerMessageText: string, options: { operatorCheck: boolean; insurance: boolean }) => Promise<void>;

interface UseHandlePurchaseProps {
  product: IAnnouncementInfo | null;
  sendSystemMessage: SendSystemMessage;
  userID: string | null;
}

const useHandlePurchase = ({ product, sendSystemMessage, userID }: UseHandlePurchaseProps) => {
  const handlePurchase = async (operatorCheck: boolean, insurance: boolean) => {
    if (!userID) {
      toast.error('Пользователь не авторизован или ID не получен');
      return;
    }

    if (!product) {
      toast.error('Товар не найден');
      return;
    }

    const deadline = dayjs().add(24, 'hour');
    const formattedDeadline = formatDeadline(deadline);
    const { buyerMessageText, sellerMessageText } = formatPurchaseMessages(product.title, formattedDeadline);

    try {
      await sendSystemMessage(buyerMessageText, sellerMessageText, { operatorCheck, insurance });
    } catch {
      toast.error('Ошибка при отправке сообщений о покупке');
    }
  };

  return handlePurchase;
};

export default useHandlePurchase;