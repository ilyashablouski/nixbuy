'use client';
import classNames from 'classnames';
import Image from 'next/image';
import { memo, useContext, useEffect, useState } from 'react';
import { toast } from 'react-toastify';

import styles from './MesageList.module.scss';
import { ReadIcon, UnReadIcon } from '../../icons';
import { MessageTypeEnum, SystemMessageActionEnum } from '../../types';
import { downloadFile } from '../../utils/prepareFiles';
import { TWO_DIGIT } from '../constants';
import { Timer } from '../Timer/Timer';
import { getServerToken } from '@/api';
import {
  confirmAnnouncementPayment,
  confirmAnnouncementPurchaseData,
} from '@/api/announcement/announcement';
import { EmitEventEnum } from '@/app/api/chat/events';
import { getCurrentUserId } from '@/app/chat/utils/getCurrentUserId';
import { SocketContext } from '@/app/wrapper';
import { AudioPlayer } from '@/components/AudioPlayer/AudioPlayer';
import { BackgroundSubstrate } from '@/components/BackgroundSubstrate';
import { CustomButton } from '@/components/CustomButton';
import { FileMessage } from '@/components/FileMessage/FileMessage';
import { ImageViewer } from '@/components/ImageViewer/ImageViewer';
import { Portal } from '@/components/Portal';
import { ReviewModal } from '@/components/ReviewModal';
import { RESPONSE_MESSAGES } from '@/constants/RESPONSE_MESSAGES';
import { useAppDispatch } from '@/store/hooks/hooks';
import {
  setEndDateTimeFromServer,
  setIsConfirmPurchaseTimerStarted,
} from '@/store/slices/payments/paymentsSlice';

import type { Message, MessageActionData, MessagesListProps } from '../../types';

const MessagesList = memo(
  ({ messages, chatId, containerRef, currentUserId }: MessagesListProps) => {
    const socket = useContext(SocketContext);
    const [reviewOpened, setReviewOpened] = useState(false);
    const [reviewProductId, setReviewProductId] = useState(0);
    const [loadingButtons, setLoadingButtons] = useState<Set<string>>(new Set());
    const [userID, setUserID] = useState<string | null>(null);
    const [viewingImage, setViewingImage] = useState<{ src: string; alt: string } | null>(null);

    const dispatch = useAppDispatch();

    // Функции для управления состоянием загрузки конкретных кнопок
    const setButtonLoading = (messageId: string, loading: boolean) => {
      setLoadingButtons((prev) => {
        const newSet = new Set(prev);
        if (loading) {
          newSet.add(messageId);
        } else {
          newSet.delete(messageId);
        }
        return newSet;
      });
    };

    const isButtonLoading = (messageId: string) => loadingButtons.has(messageId);

    useEffect(() => {
      if (currentUserId) {
        // Используем переданный currentUserId если он есть
        setUserID(currentUserId);
      } else {
        // Иначе получаем асинхронно
        const fetchUserID = async () => {
          try {
            const id = await getCurrentUserId();
            setUserID(String(id));
          } catch {
            setUserID(null);
          }
        };
        fetchUserID();
      }
    }, [currentUserId]);

    if (!userID) {
      return null;
    }

    const renderFileTextMessages = (message: Message) => {
      const { messageType } = message;
      const fileUrl = message.fileUrl;
      const fileName = message.fileName;

      if (messageType === MessageTypeEnum.IMAGE) {
        return (
          <div className={styles.imageWrapper}>
            <Image
              width={200}
              height={134}
              src={fileUrl || ''}
              alt={fileName || ''}
              className={styles.imageFile}
              onClick={() => setViewingImage({ src: fileUrl!, alt: fileName! })}
              style={{ cursor: 'pointer' }}
            />
          </div>
        );
      } else if (messageType === MessageTypeEnum.DOCUMENT || messageType === MessageTypeEnum.VIDEO) {
        return (
          <FileMessage
            messageType={messageType}
            fileName={fileName!}
            onClick={() => downloadFile(fileUrl!, fileName!)}
            className={styles.fileMessage}
          />
        );
      } else if (messageType === MessageTypeEnum.VOICE) {
        return <AudioPlayer audioSrc={message.fileUrl!} recordingTime={message.duration!} />;
      } else if (messageType === MessageTypeEnum.FILE) {
        return (
          <FileMessage
            messageType={MessageTypeEnum.FILE}
            fileName={fileName!}
            onClick={() => downloadFile(fileUrl!, fileName!)}
          />
        );
      } else {
        // Fallback для неизвестных типов файлов
        return (
          <FileMessage
            messageType={MessageTypeEnum.FILE}
            fileName={fileName || 'Файл'}
            onClick={() => downloadFile(fileUrl!, fileName!)}
          />
        );
      }
    };

    const renderConfirmDataBtn = (message: Message) => {
      if (
        message.actionType &&
        message.actionData &&
        message.actionType === SystemMessageActionEnum.CONFIRM_DATA
      ) {
        return (
          <CustomButton
            type="button"
            theme="tertiary"
            className={styles.confirmDataBtn}
            isDisabled={isButtonLoading(message.id) || message.isPressed}
            onClick={() => handleConfirmData(message.id, message.actionData!)}
          >
            {message.buttonText}
          </CustomButton>
        );
      }
    };

    const renderConfirmPaymentBtn = (message: Message) => {
      if (
        message.actionType &&
        message.actionData &&
        message.actionType === SystemMessageActionEnum.CONFIRM_PAYMENT
      ) {
        return (
          <CustomButton
            type="button"
            theme="tertiary"
            className={styles.confirmDataBtn}
            isDisabled={isButtonLoading(message.id) || message.isPressed}
            onClick={() => handleConfirmPayment(message.id, message.actionData!)}
          >
            {message.buttonText}
          </CustomButton>
        );
      }
    };

    const renderLeaveReviewBtn = (message: Message) => {
      if (
        message.actionType &&
        message.actionData &&
        message.actionType === SystemMessageActionEnum.LEAVE_REVIEW
      ) {
        return (
          <CustomButton
            type="button"
            theme="tertiary"
            className={styles.confirmDataBtn}
            isDisabled={message.isPressed}
            onClick={() => openReviewModal(message.actionData!.productId)}
          >
            {message.buttonText}
          </CustomButton>
        );
      }
    };

    const openReviewModal = (productId: number) => {
      setReviewProductId(productId);
      setReviewOpened(true);
    };

    const handleConfirmData = async (messageId: string, actionData: MessageActionData) => {
      //Confirm data by seller
      try {
        setButtonLoading(messageId, true);
        const {
          data: { accessToken },
        } = await getServerToken();

        const { productId, customerId, purchaseId } = actionData;
        await confirmAnnouncementPurchaseData({ productId, customerId, purchaseId }, accessToken);
        dispatch(setIsConfirmPurchaseTimerStarted(true));

        if (socket) {
          socket.emit(EmitEventEnum.GetChat, { chatId });
        }
      } catch (e) {
        toast.error(RESPONSE_MESSAGES.unknownError);
        console.error(RESPONSE_MESSAGES.unknownError, e);
      } finally {
        setButtonLoading(messageId, false);
      }
    };

    const handleConfirmPayment = async (messageId: string, actionData: MessageActionData) => {
      // Confirm payment by buyer
      try {
        setButtonLoading(messageId, true);
        const {
          data: { accessToken },
        } = await getServerToken();

        const { productId, sellerId, purchaseId } = actionData;
        await confirmAnnouncementPayment({ productId, sellerId, purchaseId }, accessToken);
        dispatch(setIsConfirmPurchaseTimerStarted(false));
        dispatch(setEndDateTimeFromServer(null));

        if (socket) {
          socket.emit(EmitEventEnum.GetChat, { chatId });
        }
      } catch (e) {
        toast.error(RESPONSE_MESSAGES.unknownError);
        console.error(RESPONSE_MESSAGES.unknownError, e);
      } finally {
        setButtonLoading(messageId, false);
      }
    };

    return (
      <div className={classNames(styles.messages, 'chat-messages')} ref={containerRef}>
        {messages
          .slice()
          .reverse()
          .map((msg, index) => {
            const isOwnMessage = String(msg.senderId) === String(userID);
            const isSystemMessage = msg.messageType === MessageTypeEnum.SYSTEM;

            // Debug logging для первого сообщения
            if (index === 0) {
              console.log('[MessageList] Message side check:', {
                msgSenderId: msg.senderId,
                userID: userID,
                isOwnMessage: isOwnMessage,
                comparison: `"${String(msg.senderId)}" === "${String(userID)}"`,
              });
            }

            return (
              <div
                key={`${msg.id}-${msg.createdAt}-${index}`} // Уникальный ключ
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
                      {(msg.actionType === SystemMessageActionEnum.CONFIRM_DATA ||
                        msg.actionType === SystemMessageActionEnum.CONFIRM_PAYMENT) &&
                        !msg.isPressed && <Timer deadline={msg.actionData?.deadline} />}
                    </div>
                  )}
                  {isSystemMessage ? (
                    <>
                      {!msg.systemTitle && !msg.systemMessage && (
                        <div className={styles.system_message_main}>{msg.text}</div>
                      )}
                      {msg.systemTitle && (
                        <div className={styles.system_message_main}>{msg.systemTitle}</div>
                      )}
                      {msg.systemMessage && (
                        <div className={styles.system_message_secondary}>{msg.systemMessage}</div>
                      )}
                      {renderConfirmDataBtn(msg)}
                      {renderConfirmPaymentBtn(msg)}
                      {renderLeaveReviewBtn(msg)}
                    </>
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
        {reviewOpened && (
          <Portal>
            <BackgroundSubstrate className={styles.modalBg}>
              <ReviewModal onClose={() => setReviewOpened(false)} productId={reviewProductId} />
            </BackgroundSubstrate>
          </Portal>
        )}
        {viewingImage && (
          <Portal>
            <ImageViewer
              src={viewingImage.src}
              alt={viewingImage.alt}
              onClose={() => setViewingImage(null)}
            />
          </Portal>
        )}
      </div>
    );
  },
  (prevProps, nextProps) => {
    return (
      prevProps.ownerId === nextProps.ownerId &&
      prevProps.messages === nextProps.messages &&
      prevProps.chatId === nextProps.chatId &&
      prevProps.currentUserId === nextProps.currentUserId
    );
  },
);

MessagesList.displayName = 'MessagesList';

export default MessagesList;
