import React, { useState } from 'react';
import { toast } from 'react-toastify';

import styles from './InputChat.module.scss';
import { ClipIcon, MicIcon } from '../../icons';
import { ChatInputProps } from '../../types';
import { SubscribeEventEnum } from '@/app/api/chat/events';
import { getSocket } from '@/app/api/chat/socket';

interface ExtendedChatInputProps extends ChatInputProps {
    chatId: string;
    sendMessage?: (text: string, file?: { name: string; type: string; data: string }) => void;
    className?: string;
}

const ChatInput = ({ chatId, senderId, sendMessage, className }: ExtendedChatInputProps) => {
    const [text, setText] = useState('');
    const [isRecording, setIsRecording] = useState(false);

    const socket = getSocket();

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
    };

    const handleStopRecording = () => {
        // Логика остановки записи
    };

    return (
        <div className={`${styles.chatInput} ${className || ''}`}>
            <button
                className={`${styles.fileButton} ${className ? styles.roundedButtons : ''}`} // Добавляем roundedButtons, если className передан
                title="Отправить файл"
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
                />
            </div>

            {!isRecording ? (
                <button
                    onClick={handleStartRecording}
                    className={`${styles.voiceButton} ${className ? styles.roundedButtons : ''}`} 
                    title="Записать голосовое"
                >
                    <MicIcon />
                </button>
            ) : (
                <button
                    onClick={handleStopRecording}
                    className={`${styles.voiceButton} ${className ? styles.roundedButtons : ''}`} 
                    title="Остановить запись"
                >
                    ⏹️
                </button>
            )}
        </div>
    );
};

export default ChatInput;