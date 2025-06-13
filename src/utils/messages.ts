export const formatPurchaseMessages = (
  productTitle: string,
  formattedDeadline: string,
): { buyerMessageText: string; sellerMessageText: string } => {
  const buyerMessageText = `🔒 Вы приобрели "${productTitle}".\nУ продавца есть 24 часа (до ${formattedDeadline}), чтобы отправить вам данные.\nВаша покупка под защитой Nixbuy.`;
  const sellerMessageText = `🔒 Покупатель перевел оплату 120 ₽\nДеньги заморожены и находятся в безопасности под защитой Nixbuy.`;

  return { buyerMessageText, sellerMessageText };
};

export const formatConfirmDataMessage = (
  formattedDeadline: string,
): { sellerConfirmDataText: string } => {
  const sellerConfirmDataText = `⚠️ Подтвердите данные. У вас есть 24 часа (до ${formattedDeadline}), чтобы подтвердить данные.\nПосле этого у покупателя будет 7 дней, чтобы проверить товар и подтвердить оплату.`

  return { sellerConfirmDataText };
};

// export const formatConfirmPaymentMessages = (
//   formattedDeadline: string,
// ): { sellerConfirmDataText: string } => {
//   const a = `⏳ Данные подтверждены, ожидайте. Покупатель подвердит оплату и деньги будут доступны.\nУ покупателя есть 7 дней (до 20 мая 20:20), чтобы проверить товар и подтвердить оплату. `
//   const buyerMessageText = `🔒 Вы приобрели "${productTitle}".\nУ продавца есть 24 часа (до ${formattedDeadline}), чтобы отправить вам данные.\nВаша покупка под защитой Nixbuy.`;
//   const sellerConfirmDataText = `⚠️ Подтвердите данные. У вас есть 24 часа (до ${formattedDeadline}), чтобы подтвердить данные.\nПосле этого у покупателя будет 7 дней, чтобы проверить товар и подтвердить оплату.`

//   return { sellerConfirmDataText };
// };