import Link from 'next/link';
import { FC, useState } from 'react';
import { toast } from 'react-toastify';

import { CustomButton } from '../CustomButton';
import styles from './notifications.module.scss';
import { CustomSwitch } from '../CustomSwitch';
import { updateTelegramNotificationsReq } from '@/api';
import { CustomInput } from '@/components/CustomInput';
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import { authedUser, updateTelegramSettings } from '@/store/slices/user/userSlice';

import CloseIcon from '@/assets/icons/CloseIcon.svg';
import LogoIcon from '@/assets/icons/LogoIcon.svg';
import TelegramIcon from '@/assets/icons/socials/TelegramIcon.svg';

type NotificationFormProps = {
  onClose: (isClosed: boolean) => void;
};
export const NotificationForm: FC<NotificationFormProps> = ({ onClose }) => {
  const dispatch = useAppDispatch();
  const user = useAppSelector(authedUser);

  //Todo: finish after correct telegram endpoint
  const [isEditing, setIsEditing] = useState(false);
  const [telegramNickname, setTelegramNickname] = useState(user?.telegramNickname || '@enigie');

  const handleToggle = async (checked: boolean) => {
    try {
      const response = await updateTelegramNotificationsReq({
        telegramNickname: telegramNickname,
        telegramNotificationsEnabled: checked,
      });

      dispatch(
        updateTelegramSettings({
          telegramNickname: response.data.telegramNickname,
          telegramNotificationsEnabled: response.data.telegramNotificationsEnabled,
        }),
      );
      toast.success('Настройки уведомлений обновлены');
    } catch (error) {
      console.error('Error updating notifications:', error);
      toast.error('Ошибка при обновлении настроек');
    }
  };

  const handleNicknameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTelegramNickname(e.target.value);
  };

  const saveNickname = async () => {
    try {
      const response = await updateTelegramNotificationsReq({
        telegramNickname,
        telegramNotificationsEnabled: user?.telegramNotificationsEnabled || false,
      });
      dispatch(
        updateTelegramSettings({
          telegramNickname: response.data.telegramNickname,
          telegramNotificationsEnabled: response.data.telegramNotificationsEnabled,
        }),
      );
      setIsEditing(false);
      toast.success('Никнейм обновлен');
    } catch (error) {
      console.error('Error updating nickname:', error);
      toast.error('Ошибка при обновлении никнейма');
    }
  };

  return (
    <form className={styles.form}>
      <Link href="/" className={styles.logoLink}>
        <LogoIcon className={styles.logo} />
      </Link>

      <CustomButton
        theme={'imageOutline'}
        onClick={() => {
          onClose(false);
        }}
        className={styles.clouse_icon}
      >
        <CloseIcon />
      </CustomButton>

      <h3 className={styles.title}>Уведомления</h3>
      <div className={styles.block}>🔔 Будем уведомлять о новых сообщениях</div>

      <div className={styles.form__footer}>
        <CustomButton theme={'imageOutline'} onClick={() => {}}>
          <TelegramIcon />
        </CustomButton>
        <div className={styles.form__wrapper}>
          <h4 className={styles.form__title}>Telegram</h4>
          {isEditing ? (
            <div>
              <CustomInput
                type="text"
                value={telegramNickname}
                onChange={handleNicknameChange}
                // className={styles.nicknameInput}
              />
              <CustomButton theme="secondary" onClick={saveNickname}>
                Сохранить
              </CustomButton>
            </div>
          ) : (
            <p className={styles.name}>
              {telegramNickname || user?.telegramNickname}
              <span onClick={() => setIsEditing(true)}>Изменить</span>
            </p>
          )}
          <p className={styles.form__inf}>Уведомления присылает телеграм-бот Nixbuy</p>
        </div>

        <div className={styles.switch}>
          <CustomSwitch
            initialChecked={user?.telegramNotificationsEnabled || false}
            onChange={handleToggle}
          />
        </div>
      </div>
    </form>
  );
};
