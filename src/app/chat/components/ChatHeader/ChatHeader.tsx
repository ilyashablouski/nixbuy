import React, { useState, useRef, useEffect } from 'react';

import styles from './ChatHeader.module.scss';
import { SupportAvatarIcon, BackIcon, ComplaintIcon, ComplaintModalIcon, MenuIcon } from '../../icons';
import { TimerIcon } from '../../icons';
import { ChatHeaderProps } from '../../types';
import { OFFLINE, ONLINE, SUPPORT } from '../constants';
import { UserAvatar } from '@/components/UserAvatar';

interface ExtendedChatHeaderProps extends ChatHeaderProps {
  timer?: number | null;
  timerDuration?: number;
}

const ChatHeader = ({
  chatName,
  avatar,
  online,
  onBack,
  className,
  timer,
  timerDuration,
}: ExtendedChatHeaderProps) => {
  const isSupport = chatName === SUPPORT;
  const displayOnline = isSupport ? true : online;
  const [isComplaintOpen, setIsComplaintOpen] = useState(false);
  const [showMenuButton, setShowMenuButton] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);
  const complaintButtonRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        modalRef.current &&
        !modalRef.current.contains(event.target as Node) &&
        !complaintButtonRef.current?.contains(event.target as Node)
      ) {
        setIsComplaintOpen(false);
        setShowMenuButton(false);
      }
    };

    if (isComplaintOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isComplaintOpen]);

  const formatTimer = (seconds: number | null | undefined) => {
    if (seconds === null || seconds === undefined) return '0:00:00:00';

    const days = Math.floor(seconds / (24 * 60 * 60));
    const hours = Math.floor((seconds % (24 * 60 * 60)) / (60 * 60));
    const minutes = Math.floor((seconds % (60 * 60)) / 60);
    const secs = seconds % 60;

    return `${days}:${hours < 10 ? '0' : ''}${hours}:${minutes < 10 ? '0' : ''}${minutes}:${secs < 10 ? '0' : ''}${secs}`;
  };

  // Обработчик клика на кнопку
  const handleComplaintClick = () => {
    if (!isComplaintOpen) {
      setShowMenuButton(true); 
      setIsComplaintOpen(true); 
    } else {
      setShowMenuButton(false); 
      setIsComplaintOpen(false); 
    }
  };

  return (
    <div className={`${styles.chat_header} ${className || ''}`}>
      <div className={styles.left_section}>
        <div className={styles.back_button}>
          <BackIcon onClick={onBack} />
        </div>
        <div className={styles.avatar}>
          {isSupport ? (
            <SupportAvatarIcon />
          ) : (
            <UserAvatar userImg={avatar} userName={chatName} radius={48} />
          )}
        </div>
        <div className={styles.chatInfo}>
          <h3>{chatName}</h3>
          <div className={`${styles.status} ${displayOnline ? styles.online : styles.offline}`}>
            {displayOnline ? ONLINE : OFFLINE}
          </div>
        </div>
      </div>

      {!isSupport && (
        <div className={styles.right_section}>
          {timer !== undefined && timer !== null && timerDuration !== undefined && (
            <div className={styles.timer_container}>
              <TimerIcon />
              <span className={styles.timer_text}>{formatTimer(timer)}</span>
            </div>
          )}
          <div className={styles.complaint_button} ref={complaintButtonRef}>
            {showMenuButton ? <MenuIcon /> : <ComplaintIcon onClick={handleComplaintClick} />}
          </div>
        </div>
      )}

      {/* Модалка с переключаемой иконкой */}
      {isComplaintOpen && (
        <div className={styles.complaint_modal}>
          <div ref={modalRef}>
            <ComplaintModalIcon /> {/* Модалка всегда показывает ComplaintModalIcon */}
          </div>
        </div>
      )}
    </div>
  );
};

ChatHeader.displayName = 'ChatHeader';

export default ChatHeader;