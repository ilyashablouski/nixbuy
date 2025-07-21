'use client';

import { ChangeEvent, useEffect, useState } from 'react';
import { toast } from 'react-toastify';

import styles from './account.module.scss';
// import Notification from "./component/Notification";
import { getServerToken, getUserProfileReq, updateUserProfileReq } from '@/api';
import { ChangePassword } from '@/app/account/components/ChangePassword';
import { FriendForm } from '@/app/account/components/FriendForm';
import { Notification } from '@/app/account/components/Notification';
import { AccountHeader } from '@/components/AccountPage/AccountHeader';
import { Advertising } from '@/components/AccountPage/Advertising';
import { AUTH_PATHS } from '@/components/Auth/constants/AUTH_PATHS';
import CircularSpinner from '@/components/CircularSpinner';
import { CustomParagraph } from '@/components/CustomParagraph';
import { CustomTitle } from '@/components/CustomTitle';
import ReviewsContent from '@/components/ReviewsContent';
import { RESPONSE_MESSAGES } from '@/constants/RESPONSE_MESSAGES';
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import { setAuthPath, setIsAuthPortal } from '@/store/slices/auth/authSlice';
import { authedUser, setUser, updateUserAvatar } from '@/store/slices/user/userSlice';

import ArrowIcon from '@/assets/icons/arrows/Arrow.svg';

const advertising = [
  {
    title: '🌟 Пригласи своих друзей и зарабатывайте вместе!',
    text: `Получи 10% от первой покупки нового пользователя и 10% от всех
              последующих его покупок! 🎁`,
    buttonText: 'Пригласить друга',
    theme: 'secondary' as const,
  },
  {
    title: '⚠️ Добавь двухфакторную аутентификацию',
    text: ` Двухэтапная аутентификация повышает безопасность и защищает
              учётные записи от несанкционированного доступа.`,
    buttonText: 'Защитить профиль',
    theme: 'tertiary' as const,
  },
];

export default function Account() {
  const [isChangePassword, setIsChangePassword] = useState(false);
  const [isInviteFriend, setIsInviteFriend] = useState(false);
  const [isNotification, setIsNotification] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const dispatch = useAppDispatch();
  const user = useAppSelector(authedUser);

  useEffect(() => {
    (async () => {
      setIsLoading(true);
      try {
        const {
          data: { accessToken },
        } = await getServerToken();

        const { data: userResponse } = await getUserProfileReq(accessToken);

        dispatch(setUser(userResponse.data));
      } catch (error) {
        toast.error(RESPONSE_MESSAGES.getUserError);
        console.error(RESPONSE_MESSAGES.getUserError, error);
      } finally {
        setIsLoading(false);
      }
    })();
  }, [dispatch]);

  const handleAvatarChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
      if (!allowedTypes.includes(file.type)) {
        toast.error(RESPONSE_MESSAGES.avatarFormatError);
        return;
      }
      if (file.size > 2 * 1024 * 1024) {
        toast.error(RESPONSE_MESSAGES.avatarSizeError);
        return;
      }
      try {
        const formData = new FormData();
        formData.append('file', file);

        const {
          data: { accessToken },
        } = await getServerToken();

        const response = await updateUserProfileReq(formData, accessToken);

        const newAvatarUrl = response.data.avatar;
        dispatch(updateUserAvatar(newAvatarUrl));
        toast.success(RESPONSE_MESSAGES.updateAvatarSuccess);
      } catch (error) {
        console.error('Error uploading avatar:', error);
        toast.error(RESPONSE_MESSAGES.updateAvatarError);
      }
    }
  };

  const handleEnable2faClick = () => {
    dispatch(setAuthPath(AUTH_PATHS.logInCreate2fa));
    dispatch(setIsAuthPortal(true));
  };

  if (!user || isNaN(user.id)) {
    return <CustomParagraph> User not found</CustomParagraph>;
  }

  if (isLoading) {
    return (
      <div style={{ marginTop: '100px', textAlign: 'center' }}>
        <CircularSpinner width={100} height={100} />
      </div>
    );
  }

  return (
    <>
      {isInviteFriend ? <FriendForm onClose={() => setIsInviteFriend(false)} /> : null}
      {isNotification ? <Notification onClose={() => setIsNotification(false)} /> : null}
      {isChangePassword ? <ChangePassword onClose={() => setIsChangePassword(false)} /> : null}

      <div className={styles.container}>
        <div className={styles.header}>
          <CustomTitle as="h1" className={styles.headerTitle}>
            Профиль
          </CustomTitle>
        </div>

        <section className={styles.wrapper}>
          <div className={styles.user}>
            <AccountHeader
              userName={user.name}
              rating={user.rating}
              avatar={user.avatar}
              createdAt={user.createdAt}
            />
            <div className={styles.buttons}>
              <button>
                <input
                  type="file"
                  id="file-upload"
                  className={styles.buttons__input}
                  onChange={handleAvatarChange}
                  accept="image/jpeg,image/jpg,image/png"
                />
                Изменить фото <ArrowIcon />
              </button>
              <button onClick={() => setIsChangePassword(true)}>
                Изменить пароль <ArrowIcon />
              </button>
              <button onClick={() => setIsNotification(true)}>
                Уведомления
                <div className={styles.buttons__wrapper}>
                  <div className={styles.buttons__second}>
                    {user?.isTelegramNotificationsEnabled ? 'Вкл.' : 'Выкл.'}
                  </div>
                  <ArrowIcon />
                </div>
              </button>
            </div>

            <div className={styles.advertising_adaptive}>
              {advertising.map((item, index) => {
                if (index === 1 && user.isTwoFactorAuthenticationEnabled) return null;

                return (
                  <Advertising
                    {...item}
                    key={index}
                    buttonClick={index === 0 ? () => setIsInviteFriend(true) : () => handleEnable2faClick()}
                  />
                );
              })}
            </div>

            <ReviewsContent reviews={user.reviews} />
          </div>

          <div className={styles.advertising}>
            {advertising.map((item, index) => {
              if (index === 1 && user.isTwoFactorAuthenticationEnabled) return null;

              return (
                <Advertising
                  {...item}
                  key={index}
                  buttonClick={index === 0 ? () => setIsInviteFriend(true) : () => handleEnable2faClick()}
                />
              );
            })}
          </div>
        </section>
      </div>
    </>
  );
}
