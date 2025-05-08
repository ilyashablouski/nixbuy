import { MAX_MESSAGE_LENGTH } from '../components/constants';

export const truncateMessage = (message: string) => {
    if (message.length > MAX_MESSAGE_LENGTH) {
        return message.slice(0, MAX_MESSAGE_LENGTH) + '...';
    }
    return message;
};