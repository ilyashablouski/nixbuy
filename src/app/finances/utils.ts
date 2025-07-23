export const getFinalPrice = (price: string, comissionConst: number, type = "top-up"): number => {
  const priceNum = Number(price);
  const comission = priceNum * (comissionConst / 100);
  return type === "top-up" ? priceNum + comission : priceNum - comission;
}