import { IProduct } from '@/types/products/products';
import { get2DigitNumericDate } from '@/utils/getFormattedDate';

export const getProductCardDate = (product: IProduct) => {
  return product.confirmation
    ? get2DigitNumericDate(product.confirmation.createdAt)
    : get2DigitNumericDate(product.createdAt ?? '');
};
