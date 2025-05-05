'use client';
import { useEffect, useRef, useState } from 'react';

import styles from './MesageList.module.scss';
import { ReadIcon, UnReadIcon } from '../../icons';
import { TWO_DIGIT } from '../constants';
import { getCurrentUserId } from '@/app/chat/utils/getCurrentUserId';

import type { MessagesListProps } from '../../types';

const MessagesList = ({ messages }: MessagesListProps) => {
    const [userID, setUserID] = useState<string | null>(null);
    const messagesEndRef = useRef<HTMLDivElement | null>(null);
    const messagesContainerRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        const fetchUserID = async () => {
            try {
                const id = await getCurrentUserId();
                setUserID(String(id));
            } catch {
                setUserID(null);
            }
        };
        fetchUserID();
    }, []);

    useEffect(() => {
        if (messagesContainerRef.current) {
            messagesContainerRef.current.scrollTop =
                messagesContainerRef.current.scrollHeight;
        }
    }, [messages]);

    return (
        <div className={styles.messages} ref={messagesContainerRef}>
            {messages
                .slice()
                .reverse()
                .map((msg) => {
                    const isOwnMessage =
                        String(msg.senderId) === String(userID);

                    return (
                        <div
                            key={msg.id}
                            className={`${styles.message_wrapper} ${
                                isOwnMessage
                                    ? styles.my_message_wrapper
                                    : styles.other_message_wrapper
                            }`}
                        >
                            <div
                                className={`${styles.message} ${
                                    isOwnMessage
                                        ? styles.my_message
                                        : styles.other_message
                                }`}
                            >
                                <div>{msg.text}</div>
                            </div>
                            <div className={styles.time}>
                                {new Date(msg.createdAt).toLocaleTimeString(
                                    [],
                                    {
                                        hour: TWO_DIGIT,
                                        minute: TWO_DIGIT,
                                    }
                                )}
                                {isOwnMessage && (
                                    <>
                                        {msg.read ? (
                                            <ReadIcon
                                                className={styles.read_icon}
                                            />
                                        ) : (
                                            <UnReadIcon
                                                className={styles.read_icon}
                                            />
                                        )}
                                    </>
                                )}
                            </div>
                        </div>
                    );
                })}
            <div ref={messagesEndRef} />
        </div>
    );
};

export default MessagesList;
