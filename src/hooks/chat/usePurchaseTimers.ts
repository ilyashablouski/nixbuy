import { useCallback, useEffect, useState } from "react";

import { useAppSelector } from "@/store/hooks/hooks";
import { selectIsConfirmPurchaseTimerStarted, selectIsPurchaseTimerStarted } from "@/store/slices/payments/paymentsSlice";
import { getAfter24hours, getAfter7days, getDiffFromNow, getMilliseconds } from "@/utils/dates";

export const usePurchaseTimers = (endDateFromServer: string | null) => {
  const isPurchaseTimerStarted = useAppSelector(selectIsPurchaseTimerStarted);
  const isConfirmPurchaseTimerStarted = useAppSelector(selectIsConfirmPurchaseTimerStarted);

  const [time, setTime] = useState<number | null>(null);

  const getEndOfTimer = useCallback(() => {
    if (isPurchaseTimerStarted) {
      return getAfter24hours().valueOf(); //24h timer
    } else if (isConfirmPurchaseTimerStarted) {
      return getAfter7days().valueOf(); //7 days timer
    } else if (endDateFromServer) {
      return getMilliseconds(endDateFromServer); //end date from server
    } else {
      return null
    }
  }, [endDateFromServer, isConfirmPurchaseTimerStarted, isPurchaseTimerStarted]);

  useEffect(() => {
    let interval: any = null;
    const endTime = getEndOfTimer();
    if (endTime) {
      clearInterval(interval);

      interval = setInterval(() => {
        const remainingTime = getDiffFromNow(endTime);

        if (remainingTime > 0) {
          setTime(remainingTime);
        }

        if (remainingTime <= 0) {
          setTime(null);
          clearInterval(interval);
        }
      }, 1000);
    } else {
      clearInterval(interval);
      setTime(null);
    }

    return () => clearInterval(interval);
  }, [endDateFromServer, getEndOfTimer]);

  return { time }
}