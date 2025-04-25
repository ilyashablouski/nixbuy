import clsx from 'clsx';
import Image from 'next/image';
import React from 'react';

import { ConfirmedIcon, PinIcon, SupportAvatarIcon } from '../../icons';
import { MAX_MESSAGE_LENGTH } from '../constants';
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
    unreadCount = 0,
    isActive,
    onClick,
    isSupport = false,
    avatar,
}: ChatCardProps) => {
    const latestMessage = messages[messages.length - 1]?.text || ''; // Последнее сообщение
    const lastMessageTime = messages[messages.length - 1]?.time || ''; // Время последнего сообщения

    const truncatedMessage = isSupport
        ? 'Задать вопрос'
        : truncateMessage(latestMessage);

    return (
        <div
            className={clsx(styles.card, isActive && styles.active)}
            onClick={onClick}
        >
            <div className={styles.avatar}>
                {isSupport ? (
                    <SupportAvatarIcon />
                ) : (
                    <Image
                        src={avatar || '/default-avatar.png'}
                        alt="Avatar"
                        width={44}
                        height={44}
                        className={styles.avatarImg}
                    />
                )}
            </div>

            <div className={styles.chatDetails}>
                <div className={styles.name}>
                    {isSupport ? (
                        <span className={styles.supportWithIcon}>
                            Поддержка
                            <ConfirmedIcon />
                        </span>
                    ) : (
                        chatName
                    )}
                </div>

                <div className={styles.message}>{truncatedMessage}</div>
            </div>

            <div className={styles.timeAndCount}>
                <div className={styles.time}>{lastMessageTime}</div>
                {isSupport ? (
                    <div className={styles.pinnedIcon}>
                        <PinIcon />
                    </div>
                ) : unreadCount > 0 ? (
                    <div className={styles.unreadCount}>{unreadCount}</div>
                ) : null}
            </div>
        </div>
    );
};

export default ChatCard;
