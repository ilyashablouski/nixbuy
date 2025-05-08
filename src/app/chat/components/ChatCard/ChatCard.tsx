import clsx from 'clsx';
import React from 'react';

import styles from './ChatCard.module.scss';
import {
    ConfirmedIcon,
    PinIcon,
    SupportAvatarIcon,
    StatusIcon,
} from '../../icons';
import { formatTime } from '../../utils/formatTime';
import { truncateMessage } from '../../utils/truncateMessage';
import { UserAvatar } from '@/components/UserAvatar';

import type { ChatCardProps } from '../../types';

const ChatCard = ({
    chatName,
    messages,
    unreadCount = 0,
    isActive,
    onClick,
    isSupport = false,
    avatar,
    online,
}: ChatCardProps) => {
    const lastMsg =
        Array.isArray(messages) && messages.length > 0
            ? messages[messages.length - 1]
            : null;

    const latestMessage = lastMsg?.text || '';
    const lastMessageTime = formatTime(lastMsg?.createdAt);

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
                    <UserAvatar
                        userImg={avatar}
                        userName={chatName}
                        radius={44}
                    />
                )}

                {!isSupport && (
                    <StatusIcon
                        online={online}
                        className={clsx(
                            styles.statusIndicator,
                            online ? styles.online : styles.offline
                        )}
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
