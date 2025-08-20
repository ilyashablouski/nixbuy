import { TPaymentTypes } from '@/app/finances/types';

export const getFinalPrice = (
  price: string | number,
  comissionConst: number,
  type: TPaymentTypes = 'top-up',
): number => {
  let priceNum: number;
  if (typeof price === 'string') {
    priceNum = Number(price);
  } else {
    priceNum = price;
  }
  const comission = priceNum * (comissionConst / 100);
  return type === 'top-up' ? priceNum + comission : priceNum - comission;
};

export const getPriceWithTax = (
  rawPrice: string | number,
  commission: number | null,
  type: TPaymentTypes = 'top-up',
) => {
  if (commission === null || undefined) {
    return 'null';
  }
  return Math.ceil(getFinalPrice(rawPrice, commission, type)).toString();
};
