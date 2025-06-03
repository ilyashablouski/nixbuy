export const formatPurchaseMessages = (
  productTitle: string,
  formattedDeadline: string,
): { buyerMessageText: string; sellerMessageText: string } => {
  const buyerMessageText = `🔒 Вы приобрели "${productTitle}".\nУ продавца есть 24 часа (до ${formattedDeadline}), чтобы отправить вам данные.\nВаша покупка под защитой Nixbuy.`;
  const sellerMessageText = `🔒 Покупатель перевел оплату 120 ₽\nДеньги заморожены и находятся в безопасности под защитой Nixbuy.`;

  return { buyerMessageText, sellerMessageText };
};