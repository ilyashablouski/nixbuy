'use client';
import Image from 'next/image';
import { memo, useEffect, useRef, useState } from 'react';

import styles from './MesageList.module.scss';
import { ReadIcon, UnReadIcon } from '../../icons';
import { MessageTypeEnum } from '../../types';
import { downloadFile } from '../../utils/prepareFiles';
import { TWO_DIGIT } from '../constants';
import { getCurrentUserId } from '@/app/chat/utils/getCurrentUserId';
import { AudioPlayer } from '@/components/AudioPlayer/AudioPlayer';
import { FileMessage } from '@/components/FileMessage/FileMessage';

import type { Message, MessagesListProps } from '../../types';

const MessagesList = memo(
  ({ messages, ownerId }: MessagesListProps) => {
    const [userID, setUserID] = useState<string | null>(null);
    const messagesEndRef = useRef<HTMLDivElement | null>(null);
    const messagesContainerRef = useRef<HTMLDivElement | null>(null);
    const prevMessagesLength = useRef(messages.length);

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
      if (messages.length > prevMessagesLength.current) {
        if (messagesContainerRef.current) {
          messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
        }
      }
      prevMessagesLength.current = messages.length;
    }, [messages]);

    if (!userID) {
      return null;
    }

    const isSeller = ownerId ? userID === ownerId : false;

    const renderFileTextMessages = (message: Message) => {
      const { messageType } = message;
      const fileUrl = message.fileUrl;
      const fileName = message.fileName;

      if (messageType === MessageTypeEnum.IMAGE) {
        return (
          <Image
            width={200}
            height={134}
            src={fileUrl || ""}
            alt={fileName || ""}
            className={styles.imageFile}
            onClick={() => downloadFile(fileUrl!, fileName!)}
          />
        )
      } else if (messageType === MessageTypeEnum.DOCUMENT || messageType === MessageTypeEnum.VIDEO) {
        return (
          <FileMessage
            messageType={messageType}
            fileName={fileName!}
            onClick={() => downloadFile(fileUrl!, fileName!)}
            className={styles.fileMessage}
          />
        )
      } else if (messageType === MessageTypeEnum.VOICE) {
        return <AudioPlayer audioSrc={message.fileUrl!} recordingTime={message.duration!} />
      } else {
        return (
          <FileMessage
            messageType={messageType as any}
            fileName={fileName!}
            onClick={() => downloadFile(fileUrl!, fileName!)}
          />
        )
      }
    }

    return (
      <div className={styles.messages} ref={messagesContainerRef}>
        {messages
          .slice()
          .reverse()
          .map((msg, index) => {
            const isOwnMessage = String(msg.senderId) === String(userID);
            const isSystemMessage = msg.messageType === MessageTypeEnum.SYSTEM;

            // Фильтрация системных сообщений по recipientRole
            if (isSystemMessage) {
              if (msg.recipientRole === 'seller' && !isSeller) {
                return null; // Продавец видит только свои сообщения
              }
              if (msg.recipientRole === 'buyer' && isSeller) {
                return null; // Покупатель видит только свои сообщения
              }
              // Специальные случаи для покупателя и продавца
              if (
                (msg.text.includes('Покупатель перевел оплату') || msg.text.includes('Деньги заморожены')) &&
                !isSeller
              ) {
                return null; // Только продавец видит это сообщение
              }
            }

            return (
              <div
                key={`${msg.id}-${msg.createdAt}-${index}`} // Уникальный ключ
                className={`${styles.message_wrapper} ${isSystemMessage
                  ? styles.system_message_wrapper
                  : isOwnMessage
                    ? styles.my_message_wrapper
                    : styles.other_message_wrapper
                  }`}
              >
                <div
                  className={`${styles.message} ${isSystemMessage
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
                        className={
                          lineIndex === 0 ? styles.system_message_main : styles.system_message_secondary
                        }
                      >
                        {line}
                      </div>
                    ))
                  ) : (
                    <div>
                      {msg.fileName && renderFileTextMessages(msg)}
                      {!!msg.text.length && <div>{msg.text}</div>}
                    </div>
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
  },
  (prevProps, nextProps) => {
    return prevProps.ownerId === nextProps.ownerId && prevProps.messages === nextProps.messages;
  },
);

MessagesList.displayName = 'MessagesList';

export default MessagesList;