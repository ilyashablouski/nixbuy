import { nanoid } from 'nanoid';
import React, { useState, useRef } from 'react';
import { useDispatch } from 'react-redux';

import styles from './InputChat.module.scss';
import { ClipIcon, MicIcon } from '../../icons';
import { ChatInputProps } from '../../types';
import { addMessage } from '@/store/slices/chat/chatSlice';

const ChatInput = ({
    onSendMessage,
    onSendFile,
    onSendVoice,
    chatId,
    senderId,
}: ChatInputProps & { chatId: string; senderId: string }) => {
    const [text, setText] = useState('');
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const [isRecording, setIsRecording] = useState(false);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);

    const dispatch = useDispatch();

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' && text.trim()) {
            const message = {
                id: nanoid(),
                chatId,
                senderId,
                text: text.trim(),
            };

            dispatch(addMessage(message));
            onSendMessage(text.trim());
            setText('');
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            onSendFile(file);
            e.target.value = '';
        }
    };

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

            mediaRecorder.onstop = () => {
                const audioBlob = new Blob(audioChunksRef.current, {
                    type: 'audio/webm',
                });
                onSendVoice(audioBlob);
            };

            mediaRecorder.start();
            setIsRecording(true);
        } catch (err) {
            console.error('Ошибка доступа к микрофону:', err);
        }
    };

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
