const userLocale = typeof window !== 'undefined' ? navigator.language || 'ru-RU' : 'ru-RU';

export const getFormattedDate = (dateString: string) => {
  if (dateString === '') return '';

  const date = new Date(dateString);
  return date.toLocaleDateString(userLocale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};

export const get2DigitNumericDate = (dateString: string) => {
  if (dateString === '') return 'No date';

  const date = new Date(dateString);
  return date.toLocaleDateString(userLocale, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
};

export const get2DigitTime = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleTimeString(userLocale, {
    hour: '2-digit',
    minute: '2-digit',
  });
};
