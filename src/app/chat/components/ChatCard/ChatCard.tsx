import clsx from 'clsx';
import Image from 'next/image';
import React from 'react';

import { MAX_MESSAGE_LENGTH } from '../constants';
import { chatcards } from '../mock';
import styles from './ChatCard.module.scss';

import type { ChatCardProps } from '../../types';

const truncateMessage = (message: string) => {
    if (message.length > MAX_MESSAGE_LENGTH) {
        return message.slice(0, MAX_MESSAGE_LENGTH) + '...';
    }
    return message;
};

const ChatCard = ({
    chatName,
    messages,
    unreadCount,
    isActive,
    onClick,
}: ChatCardProps) => {
    // Получаем последнее сообщение и его время
    const latestMessage = messages[messages.length - 1]?.text || ''; // Последнее сообщение
    const lastMessageTime = messages[messages.length - 1]?.time || ''; // Время последнего сообщения

    const truncatedMessage = truncateMessage(latestMessage);

    return (
        <div
            className={clsx(styles.card, isActive && styles.active)}
            onClick={onClick}
        >
            <div className={styles.avatar}>
                <Image
                    src={chatcards[0].avatar}
                    alt="Avatar"
                    width={44}
                    height={44}
                    className={styles.avatarImg}
                />
            </div>

            <div className={styles.chatDetails}>
                <div className={styles.name}>{chatName}</div>
                <div className={styles.message}>{truncatedMessage}</div>
            </div>

            <div className={styles.timeAndCount}>
                <div className={styles.time}>{lastMessageTime}</div>
                {unreadCount > 0 && (
                    <div className={styles.unreadCount}>{unreadCount}</div>
                )}
            </div>
        </div>
    );
};

export default ChatCard;