import Link from 'next/link';

import { CustomButton } from '../CustomButton';
import styles from './MobileNotificationsModal.module.scss';
import { CustomCaption } from '../CustomCaption';
import { CustomParagraph } from '../CustomParagraph';
import { CustomTitle } from '../CustomTitle';
import { UserAvatar } from '../UserAvatar';
import useWindowWidth from '@/hooks/useWindowWidth';
import { INotification } from '@/types/notifications';
import { getTimeAgo } from '@/utils/dates';

import CloseIcon from "@/assets/icons/CloseIcon.svg";
import LogoIcon from "@/assets/icons/LogoIcon.svg";

interface IProps {
  onClose: () => void;
  onRead: (id: number) => void;
  onReadAll: () => void;
  notifications: INotification[] | null;
}

export const MobileNotificationsModal = ({ onClose, notifications, onRead, onReadAll }: IProps) => {
  const windowWidth = useWindowWidth();

  const renderModalHeader = () => {
    if (windowWidth) {
      if (windowWidth > 768 - 0.2) {
        return (
          <CustomButton
            theme="imageOutline"
            className={styles.closeBtn}
            onClick={onClose}
          >
            <CloseIcon className={styles.closeIcon} />
          </CustomButton>
        )
      }

      return (
        <div className={styles.header}>
          <Link href="/" className={styles.logoLink}>
            <LogoIcon className={styles.logo} />
          </Link>
          <CustomButton
            theme="imageOutline"
            className={styles.closeBtn}
            onClick={onClose}
          >
            <CloseIcon className={styles.closeIcon} />
          </CustomButton>
        </div>
      )
    }
  }

  return (
    <div className={styles.root}>
      {renderModalHeader()}
      <div>
        <CustomTitle as="h2" className={styles.modalTitle}>
          Уведомления {`(${notifications?.length || 0})`}
        </CustomTitle>
        {!!notifications && notifications?.length && (
          <CustomButton
            className={styles.readAllBtn}
            theme='withoutStyles'
            onClick={onReadAll}
          >
            Прочитать все
          </CustomButton>
        )}
        <div className={styles.notificationsContainer}>
          {!notifications || notifications?.length === 0 && (
            <CustomParagraph as="b3" className={styles.emptyTitle}>
              Нет новых уведомлений
            </CustomParagraph>
          )}
          {notifications && !!notifications?.length && notifications.map((item) => {
            return (
              <div key={item.id} onClick={() => onRead(item.id)} className={styles.wrapperItemNotification}>
                {item.meta?.senderId ? (
                  <>
                    {!item.read && <div className={styles.greenCircleForUser}></div>}
                    <div className={styles.wrapperItemUserContent}>
                      <UserAvatar userName={item.meta?.senderName || "Nix Com"} userImg={item.meta?.senderAvatar} radius={36} />
                      <div className={styles.itemContent}>
                        <CustomCaption as="c2">{`Новое сообщение от: ${item.meta?.senderName || item.meta?.senderNameShort || item.meta?.senderId}`}</CustomCaption>
                        <CustomParagraph as="b4">{getTimeAgo(item.createdAt)}</CustomParagraph>
                        <span></span>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    {!item.read && <div className={styles.greenCircle}></div>}
                    <div className={styles.wrapperItemContent}>
                      <div className={styles.itemContent}>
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
    </div>
  )
}