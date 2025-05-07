import Image from 'next/image';
import React from 'react';

import styles from './ChatHeader.module.scss';
import {
    SupportAvatarIcon,
    BackIcon,
    userIcon,
    ComplaintIcon,
} from '../../icons';
import { ChatHeaderProps } from '../../types';
import { OFFLINE, ONLINE, SUPPORT } from '../constants';

const ChatHeader = ({ chatName, avatar, online, onBack, className }: ChatHeaderProps) => {
    const isSupport = chatName === SUPPORT;
    const displayOnline = isSupport ? true : online;

    return (
        <div className={`${styles.chat_header} ${className || ''}`}>
            <div className={styles.left_section}>
                <div className={styles.back_button}>
                    <BackIcon onClick={onBack} />
                </div>
                <div className={styles.avatar}>
                    {isSupport ? (
                        <SupportAvatarIcon />
                    ) : (
                        <Image
                            width={48}
                            height={48}
                            src={avatar || userIcon}
                            alt="Img"
                            className={styles.avatarImg}
                        />
                    )}
                </div>
                <div className={styles.chatInfo}>
                    <h3>{chatName}</h3>
                    <div
                        className={`${styles.status} ${
                            displayOnline ? styles.online : styles.offline
                        }`}
                    >
                        {displayOnline ? ONLINE : OFFLINE}
                    </div>
                </div>
            </div>

            {!isSupport && (
                <div className={styles.complaint_button}>
                    <ComplaintIcon onClick={() => {}} /> {/* to do */}
                </div>
            )}
        </div>
    );
};

export default ChatHeader;
