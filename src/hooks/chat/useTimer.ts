import { useEffect, useState } from 'react';

interface UseTimerProps {
  initialDuration: number;
  onTimerEnd: (chatId: string | null) => void;
  operatorCheck: boolean;
  currentChatId: string | null;
  sendSystemMessage: (
    buyerMessage: string,
    sellerMessage: string,
    options: { operatorCheck: boolean; insurance: boolean },
    chatId: string | null,
  ) => Promise<void>;
  insurance: boolean;
  productTitle: string;
  price: number;
}

//TODO: убрать комментарии, как будет готова проверка оператором

const useTimer = ({
  initialDuration,
  // onTimerEnd,
  operatorCheck,
  currentChatId,
  // sendSystemMessage,
  insurance,
  // productTitle,
  // price,
}: UseTimerProps) => {
  const [timer, setTimer] = useState<number | null>(null);
  const [timerDuration, setTimerDuration] = useState<number>(0);
  // const [isConfirmationSent, setIsConfirmationSent] = useState(false);
  // const [isOperatorMessageSent, setIsOperatorMessageSent] = useState(false);

  // const getDeadline = () => {
  //   const now = new Date();
  //   now.setHours(now.getHours() + 24);
  //   return now.toLocaleString('ru-RU', {
  //     day: '2-digit',
  //     month: '2-digit',
  //     year: 'numeric',
  //     hour: '2-digit',
  //     minute: '2-digit',
  //   });
  // };

  useEffect(() => {
    if (initialDuration > 0 && operatorCheck && !timer) {
      setTimerDuration(initialDuration);
      setTimer(initialDuration);

      // if (currentChatId) {
      //   sendSystemMessage(
      //     '🛡 Ваш заказ проверяется оператором. Это займет до 15 минут.',
      //     '🛡 Ваш заказ проверяется оператором. Это займет до 15 минут.',
      //     { operatorCheck: false, insurance },
      //     currentChatId,
      //   ).then(() => setIsOperatorMessageSent(true));
      // }
    }
  }, [initialDuration, operatorCheck, timer, currentChatId, insurance]);

  useEffect(() => {
    let timerInterval: NodeJS.Timeout;
    if (timer !== null && timer > 0) {
      timerInterval = setInterval(() => {
        setTimer((prev) => {
          if (prev === null || prev <= 0) {
            clearInterval(timerInterval);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerInterval) clearInterval(timerInterval);
    };
  }, [timer]);

  // useEffect(() => {
  //   if (timer === 0 && currentChatId && operatorCheck && !isConfirmationSent) {
  //     const formattedDeadline = getDeadline();
  //     const { buyerMessageText: originalBuyerMessage, sellerMessageText } = formatPurchaseMessages(
  //       productTitle,
  //       formattedDeadline,
  //     );

  //     const buyerMessageText = `✅ Всё супер с этим объявлением!\nОператор проверил — заказ подтверждён.\n${originalBuyerMessage}`;

  //     sendSystemMessage(
  //       buyerMessageText,
  //       sellerMessageText,
  //       { operatorCheck: false, insurance },
  //       currentChatId,
  //     ).then(() => {
  //       setTimerDuration(7 * 24 * 60 * 60);
  //       setTimer(7 * 24 * 60 * 60);
  //       setIsConfirmationSent(true);
  //       if (onTimerEnd) onTimerEnd(currentChatId);
  //     });
  //   }
  // }, [timer, currentChatId, operatorCheck, insurance, sendSystemMessage, onTimerEnd, isConfirmationSent, productTitle, price]);

  return { timer, timerDuration };
};

export default useTimer;