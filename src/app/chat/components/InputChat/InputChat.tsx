import React, { ChangeEvent, useContext, useState } from 'react';
import { toast } from 'react-toastify';
import { useAudioRecorder } from "react-use-audio-recorder";

import styles from './InputChat.module.scss';
import { ClipIcon, MicIcon } from '../../icons';
import { ChatInputProps, MessageTypeEnum } from '../../types';
import { SubscribeEventEnum } from '@/app/api/chat/events';
import { SocketContext } from '@/app/wrapper';
import { AudioPlayer } from '@/components/AudioPlayer/AudioPlayer';
import { getTimeFromSeconds } from '@/utils/dates';

import FileIcon from '@/assets/icons/FileIcon.svg';
import SendIcon from '@/assets/icons/SendIcon.svg';
import StopRecordIcon from '@/assets/icons/StopRecordIcon.svg';
import TrashIcon from '@/assets/icons/TrashIcon.svg';

interface ExtendedChatInputProps extends ChatInputProps {
  chatId: string;
  sendMessage?: (text: string, file?: { name: string; type: string; data: string }) => void;
  className?: string;
  productId?: string;
  chatType?: string;
}

const ChatInput = ({ chatId, senderId, sendMessage, className, productId, chatType }: ExtendedChatInputProps) => {
  const socket = useContext(SocketContext);

  const [text, setText] = useState('');
  const [voiceUrl, setVoiceUrl] = useState<string | null>(null);
  const [voiceTime, setVoiceTime] = useState<number | null>(null);
  const [file, setFile] = useState<File | null>(null);

  const {
    recordingStatus,
    recordingTime,
    startRecording,
    stopRecording,
  } = useAudioRecorder();

  const isRecording = recordingStatus === "recording";
  const recTime = getTimeFromSeconds(recordingTime);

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

    if (sendMessage) {
      sendMessage(text.trim());
      setText('');
    } else {
      const message = {
        chatId,
        senderId,
        text: text.trim(),
        messageType: MessageTypeEnum.USER,
        productId,
        type: chatType || 'product_chat',
      };
      socket.emit(SubscribeEventEnum.CreateMessage, message);
      setText('');
    }
  }

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    // Логика обработки файла
    const target = (event.target as HTMLInputElement);
    const { files } = target;
    const filesArray = Array.from(files as FileList);

    setFile(filesArray[0]);
  };

  const handleStartRecording = () => {
    // Логика начала записи
    startRecording();
  };

  const handleStopRecording = () => {
    // Логика остановки записи
    stopRecording((blob?: Blob) => {
      if (blob) {
        const url = URL.createObjectURL(blob);
        setVoiceUrl(url);
        setVoiceTime(recordingTime);
      }
    })
  };

  const renderSendBtn = () => {
    return (
      <button
        className={`${styles.voiceButton} ${styles.sendButton} ${className ? styles.roundedButtons : ''}`}
        title="Отправить"
        onClick={handleSendMessage}
      >
        <SendIcon />
      </button>
    )
  }

  const renderMicro = () => {
    return (
      <button
        onClick={handleStartRecording}
        className={`${styles.voiceButton} ${className ? styles.roundedButtons : ''}`}
        title="Записать голосовое"
      >
        <MicIcon />
      </button>
    )
  }

  const renderRecordBtn = () => {
    return (
      <div className={styles.recordingContainer}>
        {recTime && <div className={styles.recordingTime}>{recTime}</div>}
        <button
          onClick={handleStopRecording}
          className={`${styles.voiceButton} ${styles.redButton} ${className ? styles.roundedButtons : ''}`}
          title="Остановить запись"
        >
          <StopRecordIcon />
        </button>
      </div>
    )
  }

  const renderTrashBtn = () => {
    return (
      <button
        onClick={() => setVoiceUrl(null)}
        className={`${styles.voiceButton} ${styles.redButton} ${className ? styles.roundedButtons : ''}`}
        title="Отменить запись"
      >
        <TrashIcon />
      </button>
    )
  }

  const renderButtons = () => {
    if (isRecording) {
      return renderRecordBtn();
    } else {
      if (!voiceUrl && !text.length && !file) {
        return renderMicro();
      } else {
        return renderSendBtn();
      }
    }
  }

  return (
    <div className={`${styles.chatInput} ${className || ''}`}>
      {!voiceUrl ? (
        <>
          {!file ? (
            <button
              className={`${styles.fileButton} ${className ? styles.roundedButtons : ''}`}
              title="Отправить файл"
              disabled={isRecording}
            >
              <ClipIcon />
              <input
                type="file"
                className={styles.fileInput}
                onChange={handleFileChange}
                disabled={isRecording}
                accept="image/*, .pdf, .doc, .docx, .txt"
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
          {!file ? (
            <div className={styles.chatInput__textWrapper}>
              <input
                type="text"
                placeholder="Напишите сообщение"
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={isRecording}
              />
            </div>
          ) : (
            <div className={styles.loadedFile}>
              <FileIcon />
              <p>{file.name}</p>
            </div>
          )}
        </>
      ) : (
        <>
          {renderTrashBtn()}
          <AudioPlayer audioSrc={voiceUrl!} recordingTime={voiceTime!} />
        </>
      )}
      {renderButtons()}
    </div>
  );
};

export default ChatInput;
