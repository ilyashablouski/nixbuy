'use client';

import classNames from 'classnames';
import { useMemo, useRef, useState } from 'react';

import styles from './CustomDropdownForNotification.module.scss';
import { BackgroundSubstrate } from '../BackgroundSubstrate';
import { CustomButton } from '../CustomButton';
import { CustomCaption } from '../CustomCaption';
import { CustomParagraph } from '../CustomParagraph';
import { MobileNotificationsModal } from '../MobileNotificationsModal/MobileNotificationsModal';
import { Portal } from '../Portal';
import { UserAvatar } from '../UserAvatar';
import { useClickOutside } from '@/hooks/useClickOutside';
import useWindowWidth from '@/hooks/useWindowWidth';
import { useAppSelector } from '@/store/hooks/hooks';
import { selectNotifications } from '@/store/slices/notifications/notificationsSlice';
import { getTimeAgo } from '@/utils/dates';

import NotificationIcon from '@/assets/icons/Notification.svg';
import NotificationDotIcon from '@/assets/icons/NotificationDot.svg';
import SeparatorIcon from '@/assets/icons/SeparatorNotification.svg';

interface IProps {
  onRead: (id: number) => void;
  onReadAll: () => void;
}

export const CustomDropdownForNotification = ({ onRead, onReadAll }: IProps) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [isMobileModalOpened, setIsMobileModalOpened] = useState<boolean>(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const dropdownMenuRef = useRef<HTMLDivElement>(null);

  const notifications = useAppSelector(selectNotifications);

  const windowWidth = useWindowWidth();

  useClickOutside([dropdownRef, dropdownMenuRef], () => setIsOpen(false));

  const handleOpenNotifications = () => {
    if (windowWidth && windowWidth > 768 - 0.2) {
      setIsOpen(!isOpen);
    } else {
      setIsMobileModalOpened(true);
    }
  }

  const renderDropdownList = useMemo(() => {
    return (
      <div ref={dropdownMenuRef} className={classNames(styles.wrapperDropdownListNotification)}>
        <div className={classNames(styles.dropdownListNotification)}>
          <div className={classNames(styles.notifications)}>
            <CustomCaption as="c1">Уведомления {`(${notifications?.length || 0})`}</CustomCaption>
            {!!notifications && notifications?.length && (
              <CustomButton
                className={styles.readAllBtn}
                theme='withoutStyles'
                onClick={onReadAll}
              >
                Прочитать все
              </CustomButton>
            )}
          </div>
          <SeparatorIcon />
          {!notifications || notifications?.length === 0 && (
            <CustomParagraph as="b3">
              Нет новых уведомлений
            </CustomParagraph>
          )}
          {notifications && !!notifications?.length && notifications.map((item) => {
            return (
              <div key={item.id} onClick={() => onRead(item.id)} className={classNames(styles.wrapperItemNotification)}>
                {item.meta?.senderId ? (
                  <>
                    {!item.read && <div className={classNames(styles.greenCircleForUser)}></div>}
                    <div className={classNames(styles.wrapperItemUserContent)}>
                      <UserAvatar userName={item.meta?.senderName || "Nix Com"} userImg={item.meta?.senderAvatar} radius={36} />
                      <div className={classNames(styles.itemContent)}>
                        <CustomCaption as="c2">{`Новое сообщение от: ${item.meta?.senderName || item.meta?.senderNameShort || item.meta?.senderId}`}</CustomCaption>
                        <CustomParagraph as="b4">{getTimeAgo(item.createdAt)}</CustomParagraph>
                        <span></span>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    {!item.read && <div className={classNames(styles.greenCircle)}></div>}
                    <div className={classNames(styles.wrapperItemContent)}>
                      <div className={classNames(styles.itemContent)}>
                        <CustomCaption as="c2">{item.text}</CustomCaption>
                        <CustomParagraph as="b4">{getTimeAgo(item.createdAt)}</CustomParagraph>
                      </div>
                    </div>
                  </>
                )}
              </div>
            )
          })}
        </div>
      </div>
    );
  }, [notifications]);

  return (
    <div
      className={classNames(styles.wrapperDropdown)}
      ref={dropdownRef}
    >
      <button
        onClick={handleOpenNotifications}
        className={classNames(styles.button)}
        type="button"
      >
        {notifications && notifications.length !== 0 && <NotificationDotIcon className={classNames(styles.greenCircleMain)} />}
        <NotificationIcon />
      </button>
      {isOpen && <>{renderDropdownList}</>}
      {isMobileModalOpened && (
        <Portal>
          <BackgroundSubstrate className={styles.modalBg}>
            <MobileNotificationsModal
              onClose={() => setIsMobileModalOpened(false)}
              onRead={onRead}
              onReadAll={onReadAll}
              notifications={notifications}
            />
          </BackgroundSubstrate>
        </Portal>
      )}
    </div>
  );
};

export default CustomDropdownForNotification;
