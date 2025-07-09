import dayjs from 'dayjs';

const months: { [key: number]: string } = {
  1: 'январь',
  2: 'февраль',
  3: 'март',
  4: 'апрель',
  5: 'май',
  6: 'июнь',
  7: 'июль',
  8: 'август',
  9: 'сентябрь',
  10: 'октябрь',
  11: 'ноябрь',
  12: 'декабрь',
};

export const getTimeFromSeconds = (seconds: number) => {
  const days = Math.floor(seconds / (24 * 60 * 60));
  const hours = days > 0 ? Math.floor((seconds % (24 * 60 * 60)) / (60 * 60)) : Math.floor(seconds / 3600);
  const minutes = days > 0 ? Math.floor((seconds % (60 * 60)) / 60) : Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;

  const formattedHours = String(hours).padStart(2, '0');
  const formattedMinutes = String(minutes).padStart(2, '0');
  const formattedSeconds = String(Math.floor(remainingSeconds)).padStart(2, '0');

  if (days > 0) {
    const daysDeclension = getDeclension(days, 'день', 'дня', 'дней');
    return `${days} ${daysDeclension} ${formattedHours}:${formattedMinutes}`;
  }

  return `${formattedHours}:${formattedMinutes}:${formattedSeconds}`;
}

export const getNameOfMonth = (date: string) => {
  const monthNumber = dayjs(date).month() + 1;
  return months[monthNumber];
};

export const getDayOfDate = (date: string) => {
  return dayjs(date).date();
};

export const getYear = (date: string) => {
  return dayjs(date).year();
};

export const getMinutes = (date: string) => {
  const timestampMs = dayjs(date).valueOf();
  const minutes = timestampMs / (1000 * 60);
  return minutes;
};

export const getMilliseconds = (date: string) => {
  return dayjs(date).valueOf();
};

export const getAfter24hours = () => {
  return dayjs().add(24, 'hour');
}

export const getAfter7days = () => {
  return dayjs().add(7, 'day');
}

export const getDiffFromNow = (milliseconds: number) => {
  const end = dayjs(milliseconds);
  const now = dayjs();
  return end.diff(now, 'ms');
}

export const getTransformedMonth = (date: string) => {
  const month = getNameOfMonth(date);
  if (month === 'март' || month === 'август') {
    return `${month}а`;
  }

  return `${month.slice(0, month.length - 1)}я`;
};

export const formatDeadline = (date: dayjs.Dayjs = dayjs().add(24, 'hour')): string => {
  const day = date.date();
  const month = getTransformedMonth(date.toISOString());
  const hours = date.hour();
  const minutes = date.minute().toString().padStart(2, '0');
  return `${day} ${month} ${hours}:${minutes}`;
};

const getDeclension = (
  number: number,
  nominative: string,
  genitiveSingular: string,
  genitivePlural: string,
) => {
  if (number % 10 === 1 && number % 100 !== 11) {
    return nominative;
  } else if ([2, 3, 4].includes(number % 10) && ![12, 13, 14].includes(number % 100)) {
    return genitiveSingular;
  } else {
    return genitivePlural;
  }
};

export const getTimeAgo = (date: string) => {
  const today = dayjs();
  const incomingDate = dayjs(date);

  const days = today.diff(incomingDate, 'day');
  const hours = today.diff(incomingDate, 'hour');
  const mins = today.diff(incomingDate, 'minute');

  const minutesDeclension = getDeclension(mins, 'минуту', 'минуты', 'минут');
  const hoursDeclension = getDeclension(hours, 'час', 'часа', 'часов');
  const daysDeclension = getDeclension(days, 'день', 'дня', 'дней');

  if (mins > 0 && mins < 60) {
    return `${mins} ${minutesDeclension} назад`;
  } else if (hours > 0 && hours < 24) {
    return `${hours} ${hoursDeclension} назад`;
  } else if (days > 0) {
    return `${days} ${daysDeclension} назад`;
  } else {
    return 'только что';
  }
};

export const getUserCreateDate = (date: string) => {
  const day = getDayOfDate(date);
  const year = getYear(date);
  const transformedMonth = getTransformedMonth(date);

  return `${day} ${transformedMonth} ${year}`;
};
