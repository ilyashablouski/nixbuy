import dayjs from 'dayjs';

const months: { [key: number]: string } = {
  1: "январь",
  2: "февраль",
  3: "март",
  4: "апрель",
  5: "май",
  6: "июнь",
  7: "июль",
  8: "август",
  9: "сентябрь",
  10: "октябрь",
  11: "ноябрь",
  12: "декабрь"
}

export const getTimeFromSeconds = (seconds: number) => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;

  const formattedHours = String(hours).padStart(2, '0');
  const formattedMinutes = String(minutes).padStart(2, '0');
  const formattedSeconds = String(Math.round(remainingSeconds)).padStart(2, '0');

  return `${formattedHours}:${formattedMinutes}:${formattedSeconds}`;
}

export const getNameOfMonth = (date: string) => {
  const monthNumber = dayjs(date).month() + 1;
  return months[monthNumber];
}

export const getDayOfDate = (date: string) => {
  return dayjs(date).date();
}

export const getYear = (date: string) => {
  return dayjs(date).year();
}

export const getMinutes = (date: string) => {
  return dayjs(date).minute();
}

export const getTransformedMonth = (date: string) => {
  const month = getNameOfMonth(date);
  if (month === "март" || month === "август") {
    return `${month}а`
  }

  return `${month.slice(0, month.length - 1)}я`
}

export const formatDeadline = (date: dayjs.Dayjs = dayjs().add(24, 'hour')): string => {
  const day = date.date();
  const month = getTransformedMonth(date.toISOString());
  const hours = date.hour();
  const minutes = date.minute().toString().padStart(2, '0');
  return `${day} ${month} ${hours}:${minutes}`;
};