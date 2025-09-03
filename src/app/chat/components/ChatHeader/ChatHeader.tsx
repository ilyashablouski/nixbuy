import React, { useState, useRef, useEffect } from 'react';

import styles from './ChatHeader.module.scss';
import { SupportAvatarIcon, BackIcon, ComplaintIcon, MenuIcon } from '../../icons';
import { TimerIcon } from '../../icons';
import { ChatHeaderProps } from '../../types';
import { OFFLINE, ONLINE, SUPPORT } from '../constants';
import { UserAvatar } from '@/components/UserAvatar';
import { useAppDispatch } from '@/store/hooks/hooks';
import { setIsDisputeStarted } from '@/store/slices/chat/chatSlice';
import { getTimeFromSeconds } from '@/utils/dates';

import DisputeIcon from '@/assets/icons/DisputeIcon.svg';

interface ExtendedChatHeaderProps extends ChatHeaderProps {
  timer?: number | null;
  isPurchaseProcess: boolean;
  onBack?: () => void; // Явно указываем что onBack опциональный
}

const ChatHeader = ({
  chatName,
  avatar,
  online,
  onBack,
  className,
  timer,
  isPurchaseProcess,
}: ExtendedChatHeaderProps) => {
  const isSupport = chatName === SUPPORT;
  const displayOnline = isSupport ? true : online;
  const [isComplaintOpen, setIsComplaintOpen] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);
  const complaintButtonRef = useRef<HTMLDivElement>(null);
  const dispatch = useAppDispatch();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        modalRef.current &&
        !modalRef.current.contains(event.target as Node) &&
        !complaintButtonRef.current?.contains(event.target as Node)
      ) {
        setIsComplaintOpen(false);
      }
    };

    if (isComplaintOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isComplaintOpen]);

  const formatTimer = (milliseconds: number | null | undefined) => {
    if (!milliseconds) return null;

    const seconds = milliseconds / 1000;
    return getTimeFromSeconds(seconds);
  };

  const handleComplaintClick = () => {
    setIsComplaintOpen(!isComplaintOpen);
  };

  const handleStartDispute = () => {
    dispatch(setIsDisputeStarted(true));
    handleComplaintClick();
  }

  return (
    <div className={`${styles.chat_header} ${className || ''}`}>
      <div className={styles.left_section}>
        {onBack && (
          <div className={styles.back_button}>
            <BackIcon onClick={onBack} />
          </div>
        )}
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

      {!isSupport && isPurchaseProcess && (
        <div className={styles.right_section}>
          {timer && (
            <div className={styles.timer_container}>
              <TimerIcon />
              <span className={styles.timer_text}>{formatTimer(timer)}</span>
            </div>
          )}
          <div className={styles.complaint_button} ref={complaintButtonRef} onClick={handleComplaintClick}>
            {isComplaintOpen ? <MenuIcon /> : <ComplaintIcon />}
          </div>
        </div>
      )}

      {isComplaintOpen && (
        <div ref={modalRef} className={styles.complaint_modal}>
          {/* <button className={styles.complaint_modal_btn}>
            <p>Поддержка</p>
          </button> */}
          <button className={styles.complaint_modal_btn} onClick={handleStartDispute}>
            <DisputeIcon />
            <p>Арбитраж</p>
          </button>
        </div>
      )}
    </div>
  );
};

ChatHeader.displayName = 'ChatHeader';

export default ChatHeader;