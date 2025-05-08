import React from 'react';

import styles from './ChatHeader.module.scss';
import {
    SupportAvatarIcon,
    BackIcon,
    ComplaintIcon,
} from '../../icons';
import { ChatHeaderProps } from '../../types';
import { OFFLINE, ONLINE, SUPPORT } from '../constants';
import { UserAvatar } from '@/components/UserAvatar';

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
                        <UserAvatar
                            userImg={avatar}
                            userName={chatName}
                            radius={48}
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
