import React, { useState, useRef } from 'react';
import { toast } from 'react-toastify';

import styles from './InputChat.module.scss';
import { ClipIcon, MicIcon } from '../../icons';
import { ChatInputProps } from '../../types';
import { SubscribeEventEnum } from '@/app/api/chat/events';
import { getSocket } from '@/app/api/chat/socket';

const ChatInput = ({ chatId }: ChatInputProps & { chatId: string }) => {
    const [text, setText] = useState('');
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const [isRecording, setIsRecording] = useState(false);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);
    const socket = getSocket();

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' && text.trim()) {
            if (!socket || !socket.connected) {
                toast.error('Соединение не установлено');
                return;
            }

            const message = {
                chatId,
                text: text.trim(),
            };

            socket.emit(SubscribeEventEnum.CreateMessage, message);

            setText('');
        }
    };

    {/* TO DO */}
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            e.target.value = '';
        }
    };

     {/* TO DO */}
    const handleStartRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                audio: true,
            });
            const mediaRecorder = new MediaRecorder(stream);
            mediaRecorderRef.current = mediaRecorder;
            audioChunksRef.current = [];

            mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    audioChunksRef.current.push(event.data);
                }
            };

            mediaRecorder.onstop = () => {};

            mediaRecorder.start();
            setIsRecording(true);
        } catch (err) {
            console.error('Ошибка доступа к микрофону:', err);
        }
    };

     {/* TO DO */}
    const handleStopRecording = () => {
        mediaRecorderRef.current?.stop();
        setIsRecording(false);
    };

    return (
        <div className={styles.chatInput}>
            <button
                onClick={() => fileInputRef.current?.click()}
                className={styles.fileButton}
                title="Отправить файл"
            >
                <ClipIcon />
            </button>
            <input
                type="file"
                ref={fileInputRef}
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
                    className={styles.voiceButton}
                    title="Записать голосовое"
                >
                    <MicIcon />
                </button>
            ) : (
                <button
                    onClick={handleStopRecording}
                    className={styles.voiceButton}
                    title="Остановить запись"
                >
                    ⏹️
                </button>
            )}
        </div>
    );
};

export default ChatInput;
