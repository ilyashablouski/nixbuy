import Image from 'next/image';
import React from 'react';

import styles from './ChatHeader.module.scss';

type ChatHeaderProps = {
    chatName: string;
    avatar: string;
    status: 'Онлайн' | 'Оффлайн' | string;
};

const ChatHeader = ({ chatName, avatar, status }: ChatHeaderProps) => {
    return (
        <div className={styles.chat_header}>
            <div className={styles.avatar}>
                <Image
                    width={48}
                    height={48}
                    src={avatar}
                    alt="Avatar"
                    className={styles.avatarImg}
                />
            </div>
            <div className={styles.chatInfo}>
                <h3>{chatName}</h3>
                <div
                    className={`${styles.status} ${
                        status === 'Онлайн' ? styles.online : styles.offline
                    }`}
                >
                    {status === 'Онлайн' ? 'Онлайн' : 'Офлайн'}
                </div>
            </div>
        </div>
    );
};

export default ChatHeader;