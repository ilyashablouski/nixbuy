import { toast } from 'react-toastify';

import { formatPurchaseMessages } from '@/utils/messages';

import type { IAnnouncementInfo } from '@/app/create-announcement/types';

interface UseHandlePurchaseProps {
  product: IAnnouncementInfo | null;
  sendSystemMessage: (
    buyerMessage: string,
    sellerMessage: string,
    options: { operatorCheck: boolean; insurance: boolean },
    chatId: string | null,
  ) => Promise<any>;
  userID: string | null;
}

interface ChatData {
  id: string;
  name: string;
  avatar: string;
  customerId: number;
  owner: {
    id: number;
    name: string;
    avatar: string;
  };
  chatType: string;
}

interface HandlePurchaseResult {
  chatData: ChatData | null;
  formattedDeadline: string | null;
}

export const useHandlePurchase = ({ product, sendSystemMessage, userID }: UseHandlePurchaseProps) => {
  const handlePurchase = async (operatorCheck: boolean, insurance: boolean): Promise<HandlePurchaseResult> => {
    if (!product || !userID) {
      toast.error('Ошибка: данные продукта или пользователя отсутствуют');
      return { chatData: null, formattedDeadline: null };
    }

    if (!operatorCheck) {
      // Если проверка оператором не выбрана, отправляем сообщения сразу
      const formattedDeadline = new Date(Date.now() + 24 * 60 * 60 * 1000).toLocaleString('ru-RU', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });

      const { buyerMessageText, sellerMessageText } = formatPurchaseMessages(product.title, formattedDeadline);

      const chatData = await sendSystemMessage(buyerMessageText, sellerMessageText, { operatorCheck, insurance }, null);
      return { chatData, formattedDeadline };
    }

    //TODO: заглушки. пересмотреть, когда будет проверка оператором
    const chatData = await sendSystemMessage('', '', { operatorCheck, insurance }, null);
    return { chatData, formattedDeadline: null };
  };

  return handlePurchase;
};

export default useHandlePurchase;