export const formatPurchaseMessages = (
  productTitle: string,
  formattedDeadline: string,
): { buyerMessageText: string; sellerMessageText: string } => {
  const buyerMessageText = `Вы приобрели "${productTitle}". У продавца есть 24 часа (до ${formattedDeadline}), чтобы отправить вам данные. Ваша покупка под защитой Nixbuy.`;
  const sellerMessageText = `Ваш товар "${productTitle}" куплен. У вас есть 24 часа (до ${formattedDeadline}) для передачи данных покупателю.`;

  return { buyerMessageText, sellerMessageText };
};