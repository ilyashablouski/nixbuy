'use client';
import { useEffect, useRef, useState } from 'react';

import styles from './MesageList.module.scss'
import { ReadIcon, UnReadIcon } from '../../icons';
import { MessageTypeEnum } from '../../types';
import { TWO_DIGIT } from '../constants';
import { getCurrentUserId } from '@/app/chat/utils/getCurrentUserId';

import type { MessagesListProps } from '../../types';

const MessagesList = ({ messages, ownerId }: MessagesListProps) => {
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
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
    }
  }, [messages]);

  if (!userID) {
    return null;
  }

  const isSeller = ownerId ? userID === ownerId : false;

  return (
    <div className={styles.messages} ref={messagesContainerRef}>
      {messages
        .slice()
        .reverse()
        .map((msg, index) => {
          const isOwnMessage = String(msg.senderId) === String(userID);
          const isSystemMessage = msg.messageType === MessageTypeEnum.SYSTEM;

          // Фильтрация системных сообщений: продавец видит четные, покупатель — нечетные
          if (isSystemMessage) {
            if (isSeller && index % 2 === 0) {
              // Продавец видит сообщения с четным индексом
            } else if (!isSeller && index % 2 === 1) {
              // Покупатель видит сообщения с нечетным индексом
            } else {
              return null;
            }
          }

          return (
            <div
              key={msg.id}
              className={`${styles.message_wrapper} ${
                isSystemMessage
                  ? styles.system_message_wrapper
                  : isOwnMessage
                    ? styles.my_message_wrapper
                    : styles.other_message_wrapper
              }`}
            >
              <div
                className={`${styles.message} ${
                  isSystemMessage
                    ? styles.system_message
                    : isOwnMessage
                      ? styles.my_message
                      : styles.other_message
                }`}
              >
                {isSystemMessage && (
                  <div className={styles.system_message_wrapper}>
                    <div className={styles.system_label}>Оповещение</div>
                    <div className={styles.system_label}>Nixbuy</div>
                  </div>
                )}
                {isSystemMessage ? (
                  msg.text.split('\n').map((line, lineIndex) => (
                    <div
                      key={`${msg.id}-line-${lineIndex}`}
                      className={lineIndex === 0 ? styles.system_message_main : styles.system_message_secondary}
                    >
                      {line}
                    </div>
                  ))
                ) : (
                  <div>{msg.text}</div>
                )}
              </div>
              <div className={styles.time}>
                {new Date(msg.createdAt).toLocaleTimeString([], {
                  hour: TWO_DIGIT,
                  minute: TWO_DIGIT,
                })}
                {!isSystemMessage && isOwnMessage && (
                  <>
                    {msg.read ? (
                      <ReadIcon className={styles.read_icon} />
                    ) : (
                      <UnReadIcon className={styles.read_icon} />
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