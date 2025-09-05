/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { ChangeEvent, useContext, useState } from 'react';
import { toast } from 'react-toastify';

import styles from './InputChat.module.scss';
import { ClipIcon, MicIcon } from '../../icons';
import { ChatInputProps, MessageTypeEnum } from '../../types';
import {
  allowedMimeTypes,
  checkFileSize,
  getFileMessageType,
  prepareAudioForUpload,
  prepareFileForUpload,
} from '../../utils/prepareFiles';
import { EmitEventEnum, SubscribeEventEnum } from '@/app/api/chat/events';
import { SocketContext } from '@/app/wrapper';
import { AudioPlayer } from '@/components/AudioPlayer/AudioPlayer';
import { FileMessage } from '@/components/FileMessage/FileMessage';
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import { selectIsDisputeStarted, setIsDisputeStarted } from '@/store/slices/chat/chatSlice';

import SendIcon from '@/assets/icons/SendIcon.svg';
import StopRecordIcon from '@/assets/icons/StopRecordIcon.svg';
import TrashIcon from '@/assets/icons/TrashIcon.svg';

interface ExtendedChatInputProps extends ChatInputProps {
  chatId: string;
  sendMessage?: (text: string | null, file?: { file: any; type: MessageTypeEnum }) => void;
  className?: string;
  productId?: string;
  chatType?: string;
  targetUserId?: number;
}

// TODO: найти решение для записи голосовых. Текущее не работает при next build
// Текущее решение закомментировано

const ChatInput = ({
  chatId,
  senderId,
  sendMessage,
  className,
  productId,
  chatType,
  targetUserId,
}: ExtendedChatInputProps) => {
  const socket = useContext(SocketContext);
  const dispatch = useAppDispatch();

  const isDisputeStarted = useAppSelector(selectIsDisputeStarted);

  const [text, setText] = useState('');
  const [voiceUrl, setVoiceUrl] = useState<string | null>(null);
  const [voiceTime, setVoiceTime] = useState<number | null>(null);
  const [voiceBlob, setVoiceBlob] = useState<Blob | null>(null);
  const [file, setFile] = useState<File | null>(null);

  // const {
  //   recordingStatus,
  //   recordingTime,
  //   startRecording,
  //   stopRecording,
  // } = useAudioRecorder();

  // const isRecording = recordingStatus === "recording";
  // const recTime = getTimeFromSeconds(recordingTime);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && text.trim()) {
      handleSendMessage();
    }
  };

  const handleSendMessage = () => {
    if (!socket || !socket.connected) {
      toast.error('Соединение не установлено');
      return;
    }

    if (file) {
      handleSendFile();
      return;
    }

    // if (voiceUrl) {
    //   handleSendVoiceMessage();
    //   return;
    // }

    if (isDisputeStarted) {
      const message = {
        chatId,
        reason: text.trim(),
      };
      socket.emit(SubscribeEventEnum.DisputeInit, message);
      setText('');
      dispatch(setIsDisputeStarted(false));
    }

    if (sendMessage) {
      sendMessage(text.trim());
      setText('');
    } else {
      const message: any = {
        chatId: chatId || '', // Передаем пустую строку если нет chatId
        senderId,
        text: text.trim(),
        messageType: MessageTypeEnum.USER,
        type: chatType || 'product_chat',
      };
      
      // Для нового чата (без chatId) нужны productId и to
      if (!chatId) {
        message.productId = productId;
        message.to = targetUserId;
      }
      
      socket.emit(SubscribeEventEnum.CreateMessage, message);
      setText('');
    }
  };

  const handleSendFile = async () => {
    try {
      if (!socket || !socket.connected) {
        toast.error('Соединение не установлено');
        return;
      }

      const fileData = await prepareFileForUpload(file!);

      const messageType = getFileMessageType(file!.type);

      if (sendMessage) {
        sendMessage(text.trim(), { file: fileData, type: messageType });
        setText('');
        setFile(null);
      } else {
        const fileMessage: any = {
          chatId: chatId || '',
          senderId,
          text: text.trim(),
          messageType,
          file: fileData,
          type: chatType || 'product_chat',
        };
        
        // Для нового чата (без chatId) нужны productId и to
        if (!chatId) {
          fileMessage.productId = productId;
          fileMessage.to = targetUserId;
        }
        
        socket.emit(EmitEventEnum.CreateMessageWithFile, fileMessage);
      }
    } catch (error) {
      console.error('Ошибка подготовки файла:', error);
      toast.error('Ошибка подготовки файла');
    } finally {
      setText('');
      setFile(null);
    }
  };

  const handleSendVoiceMessage = async () => {
    try {
      if (!socket || !socket.connected) {
        toast.error('Соединение не установлено');
        return;
      }

      if (voiceBlob) {
        const voiceFile = await prepareAudioForUpload(voiceBlob, voiceTime!);

        if (sendMessage) {
          sendMessage(null, { file: voiceFile, type: MessageTypeEnum.VOICE });
          setVoiceUrl(null);
          setVoiceBlob(null);
        } else {
          const voiceMessage: any = {
            chatId: chatId || '',
            senderId,
            messageType: MessageTypeEnum.VOICE,
            file: voiceFile,
            type: chatType || 'product_chat',
          };
          
          // Для нового чата (без chatId) нужны productId и to
          if (!chatId) {
            voiceMessage.productId = productId;
            voiceMessage.to = targetUserId;
          }
          
          socket.emit(EmitEventEnum.CreateMessageWithFile, voiceMessage);
        }
      }
    } catch (error) {
      console.error('Ошибка подготовки файла:', error);
      toast.error('Ошибка подготовки файла');
    } finally {
      setVoiceUrl(null);
      setVoiceBlob(null);
    }
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    // Логика обработки файла
    if (checkFileSize(event)) {
      const target = event.target as HTMLInputElement;
      const { files } = target;
      const filesArray = Array.from(files as FileList);

      setFile(filesArray[0]);
    } else {
      toast.error('Размер загружаемого файла слишком велик');
    }
  };

  const handleStartRecording = () => {
    // Логика начала записи
    // startRecording();
  };

  const handleStopRecording = () => {
    // Логика остановки записи
    // stopRecording((blob?: Blob) => {
    //   if (blob) {
    //     const url = URL.createObjectURL(blob);
    //     setVoiceUrl(url);
    //     setVoiceTime(recordingTime);
    //     setVoiceBlob(blob);
    //   }
    // })
  };

  const renderSendBtn = () => {
    return (
      <button
        className={`${styles.voiceButton} ${styles.sendButton} ${className ? styles.roundedButtons : ''}`}
        title="Отправить"
        onClick={handleSendMessage}
        disabled={!text.length && !file}
      >
        <SendIcon />
      </button>
    );
  };

  const renderMicro = () => {
    return (
      <button
        onClick={handleStartRecording}
        className={`${styles.voiceButton} ${className ? styles.roundedButtons : ''}`}
        title="Записать голосовое"
      >
        <MicIcon />
      </button>
    );
  };

  const renderRecordBtn = () => {
    return (
      <div className={styles.recordingContainer}>
        {/* {recTime && <div className={styles.recordingTime}>{recTime}</div>} */}
        <button
          onClick={handleStopRecording}
          className={`${styles.voiceButton} ${styles.redButton} ${className ? styles.roundedButtons : ''}`}
          title="Остановить запись"
        >
          <StopRecordIcon />
        </button>
      </div>
    );
  };

  const renderTrashBtn = () => {
    return (
      <button
        onClick={() => setVoiceUrl(null)}
        className={`${styles.voiceButton} ${styles.redButton} ${className ? styles.roundedButtons : ''}`}
        title="Отменить запись"
      >
        <TrashIcon />
      </button>
    );
  };

  const renderButtons = () => {
    // if (isRecording) {
    //   return renderRecordBtn();
    // } else {
    //   if (!voiceUrl && !text.length && !file) {
    //     return renderMicro();
    //   } else {
    //     return renderSendBtn();
    //   }
    // }
  };

  return (
    <div className={`${styles.chatInput} ${className || ''}`}>
      {!voiceUrl ? (
        <>
          {!file ? (
            <button
              className={`${styles.fileButton} ${className ? styles.roundedButtons : ''}`}
              title="Отправить файл"
              // disabled={isRecording}
            >
              <ClipIcon />
              <input
                type="file"
                className={styles.fileInput}
                onChange={handleFileChange}
                // disabled={isRecording}
                accept={allowedMimeTypes.join(', ')}
              />
            </button>
          ) : (
            <button
              onClick={() => setFile(null)}
              className={`${styles.voiceButton} ${styles.redButton} ${className ? styles.roundedButtons : ''}`}
              title="Удалить файл"
            >
              <TrashIcon />
            </button>
          )}
          <div className={styles.fileWithInput}>
            {file && (
              <FileMessage
                messageType={getFileMessageType(file!.type) || MessageTypeEnum.FILE}
                fileName={file.name}
                className={styles.inputLoadedFile}
              />
            )}
            <div className={styles.chatInput__textWrapper}>
              <input
                type="text"
                placeholder={isDisputeStarted ? 'Введите ваш запрос' : 'Напишите сообщение'}
                value={text}
                onChange={(e) => {
                  setText(e.target.value);
                }}
                onKeyDown={handleKeyDown}
                // disabled={isRecording}
              />
            </div>
          </div>
        </>
      ) : (
        <>
          {renderTrashBtn()}
          <AudioPlayer audioSrc={voiceUrl!} recordingTime={voiceTime!} />
        </>
      )}
      {renderSendBtn()}
      {/* {renderButtons()} */}
    </div>
  );
};

export default ChatInput;
