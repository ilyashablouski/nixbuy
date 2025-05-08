import { MILLISECONDS_IN_WEEK, NUMERIC, RU, TWO_DIGIT, WEEKDAY_SHORT } from "../components/constants";

export const formatTime = (createdAt: string | undefined): string => {
    if (!createdAt) return '';

    const messageDate = new Date(createdAt);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);

    const isToday =
        messageDate.getDate() === today.getDate() &&
        messageDate.getMonth() === today.getMonth() &&
        messageDate.getFullYear() === today.getFullYear();

    const isYesterday =
        messageDate.getDate() === yesterday.getDate() &&
        messageDate.getMonth() === yesterday.getMonth() &&
        messageDate.getFullYear() === yesterday.getFullYear();

    const isWithinWeek =
        messageDate >= new Date(today.getTime() - MILLISECONDS_IN_WEEK) &&
        messageDate < yesterday;

    if (isToday) {
        return messageDate.toLocaleTimeString(RU, {
            hour: TWO_DIGIT,
            minute: TWO_DIGIT,
        });
    } else if (isYesterday) {
        return messageDate
            .toLocaleDateString(RU, { weekday: WEEKDAY_SHORT })
            .toLowerCase();
    } else if (isWithinWeek) {
        return messageDate
            .toLocaleDateString(RU, { weekday: WEEKDAY_SHORT })
            .toLowerCase();
    } else {
        return messageDate.toLocaleDateString(RU, {
            day: NUMERIC,
            month: WEEKDAY_SHORT,
        });
    }
};