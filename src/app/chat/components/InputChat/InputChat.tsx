import React, { useContext, useState } from 'react';
import { toast } from 'react-toastify';
import { useAudioRecorder } from "react-use-audio-recorder";

import styles from './InputChat.module.scss';
import { ClipIcon, MicIcon } from '../../icons';
import { ChatInputProps, MessageTypeEnum } from '../../types';
import { SubscribeEventEnum } from '@/app/api/chat/events';
import { SocketContext } from '@/app/wrapper';
import { getTimeFromSeconds } from '@/utils/dates';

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

  const {
    recordingStatus,
    recordingTime,
    startRecording,
    stopRecording,
    // pauseRecording,
    // resumeRecording,
    // getBlob,
    // saveRecording,
  } = useAudioRecorder();

  const isRecording = recordingStatus === "recording";
  const recTime = getTimeFromSeconds(recordingTime);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && text.trim()) {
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
  };

  const handleFileChange = () => {
    // Логика обработки файла
  };

  const handleStartRecording = async () => {
    // Логика начала записи
    startRecording();
  };

  const handleStopRecording = () => {
    // Логика остановки записи
    stopRecording((blob?: Blob) => {
      if (blob) {
        const url = URL.createObjectURL(blob);
        setVoiceUrl(url)
      }
    })
  };

  return (
    <div className={`${styles.chatInput} ${className || ''}`}>
      {!voiceUrl ? (
        <>
          <button
            className={`${styles.fileButton} ${className ? styles.roundedButtons : ''}`} // Добавляем roundedButtons, если className передан
            title="Отправить файл"
            disabled={isRecording}
          >
            <ClipIcon />
          </button>
          <input
            type="file"
            onChange={handleFileChange}
            style={{ display: 'none' }}
            accept="image/*, .pdf, .doc, .docx, .txt"
          />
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
        </>
      ) : (
        <>
          <audio className={styles.audio} src={voiceUrl} controls />
          <button
            onClick={() => setVoiceUrl(null)}
            className={`${styles.voiceButton} ${className ? styles.roundedButtons : ''}`}
            title="Отменить запись"
          >
            ❌
          </button>
        </>
      )}

      {!isRecording ? (
        <button
          onClick={handleStartRecording}
          className={`${styles.voiceButton} ${className ? styles.roundedButtons : ''}`}
          title="Записать голосовое"
        >
          <MicIcon />
        </button>
      ) : (
        <div className={styles.recordingContainer}>
          {recTime && <div className={styles.recordingTime}>{recTime}</div>}
          <button
            onClick={handleStopRecording}
            className={`${styles.voiceButton} ${className ? styles.roundedButtons : ''}`}
            title="Остановить запись"
          >
            ⏹️
          </button>
        </div>
      )}
    </div>
  );
};

export default ChatInput;
