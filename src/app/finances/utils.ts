import { SERVICE_COMMISSION } from '@/constants/consts';

export const getFinalPrice = (price: string | number, comissionConst: number, type = 'top-up'): number => {
  let priceNum: number;
  if (typeof price === 'string') {
    priceNum = Number(price);
  } else {
    priceNum = price;
  }
  const comission = priceNum * (comissionConst / 100);
  return type === 'top-up' ? priceNum + comission : priceNum - comission;
};

export const getPriceWithTax = (rawPrice: string | number) =>
  getFinalPrice(rawPrice, SERVICE_COMMISSION).toFixed().toString();
