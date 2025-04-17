export const getFinalPrice = (price: string, comissionConst: number): number => {
  const priceNum = Number(price);
  const comission = priceNum * (comissionConst / 100);
  return priceNum + comission;
}