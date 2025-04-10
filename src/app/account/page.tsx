'use client';

import { ChangeEvent, useState } from 'react';
import { toast } from 'react-toastify';

import styles from './account.module.scss';
// import Notification from "./component/Notification";
import { getServerToken, updateUserAvatarReq } from '@/api';
import { ChangePassword } from '@/app/account/components/ChangePassword';
import { FriendForm } from '@/app/account/components/FriendForm';
import { Notification } from '@/app/account/components/Notification';
import { TwoFactory } from '@/app/account/components/TwoFactor';
import { AccountHeader } from '@/components/AccountPage/AccountHeader';
import { Advertising } from '@/components/AccountPage/Advertising';
import { RESPONSE_MESSAGES } from '@/constants/RESPONSE_MESSAGES';
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import { authedUser, updateUserAvatar } from '@/store/slices/user/userSlice';

import ArrowIcon from '@/assets/icons/arrows/Arrow.svg';

const advertising = [
  {
    title: '🌟 Пригласи своих друзей и зарабатывайте вместе!',
    text: `Получи 5% от первой покупки нового пользователя и 1% от всех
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
  const [isTwoFactory, setIsTwoFactory] = useState(false);
  const [isNotification, setIsNotification] = useState(false);
  // const [accessToken, setAccessToken] = useState<string>('');

  // useEffect(() => {
  //   async function fetchToken() {
  //     try {
  //       const { data } = await getServerToken();
  //       //ToDo: remove after testing
  //       console.log(data);
  //       setAccessToken(data.accessToken);
  //     } catch (error) {
  //       console.error(RESPONSE_MESSAGES.tokenError, error);
  //       toast.error(RESPONSE_MESSAGES.tokenError);
  //     }
  //   }
  //
  //   fetchToken();
  // }, []);

  const dispatch = useAppDispatch();
  const user = useAppSelector(authedUser);

  const handleAvatarChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      try {
        const formData = new FormData();
        formData.append('file', file);

        //ToDo: remove if access_token is not needed
        const {
          data: { accessToken },
        } = await getServerToken();

        console.log('accessToken', accessToken);

        // Отправляем запрос на сервер
        const response = await updateUserAvatarReq(formData, accessToken);
        console.log('response:', response);

        // Предполагаем, что сервер возвращает URL или идентификатор нового аватара
        const newAvatarUrl = response.data.avatar; // адаптируй под реальный ответ сервера
        dispatch(updateUserAvatar(newAvatarUrl));
        toast.success(RESPONSE_MESSAGES.updateAvatarSuccess);
      } catch (error) {
        console.error('Error uploading avatar:', error);
        toast.error(RESPONSE_MESSAGES.updateAvatarError);
      }
    }
  };

  // if (!user || !accessToken || isNaN(user.id)) {
  //   return <div>Загрузка...</div>;
  // }

  return (
    <>
      {isInviteFriend ? <FriendForm onClose={() => setIsInviteFriend(false)} /> : null}
      {isTwoFactory ? <TwoFactory type="enable" onClose={() => setIsTwoFactory(false)} /> : null}
      {isNotification ? <Notification onClose={() => setIsNotification(false)} /> : null}
      {isChangePassword ? <ChangePassword onClose={() => setIsChangePassword(false)} /> : null}

      <div className={styles.container}>
        <div className={styles.header}>
          <h3 className={styles.header__title}>Профиль</h3>
        </div>

        <section className={styles.wrapper}>
          <div className={styles.user}>
            <AccountHeader
              userName={user?.name ?? ''}
              rating={user?.rating ?? '0'}
              avatar={user?.avatar ?? null}
            />
            <div className={styles.buttons}>
              <button>
                <input
                  type="file"
                  id="file-upload"
                  className={styles.buttons__input}
                  onChange={handleAvatarChange}
                  accept="image/*"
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
                    {/*{user?.telegramNotificationsEnabled ? 'Вкл.' : 'Выкл.'}*/}
                  </div>
                  <ArrowIcon />
                </div>
              </button>
            </div>

            <div className={styles.advertising_adaptive}>
              {advertising.map((item, id) => {
                return (
                  <Advertising
                    {...item}
                    key={id}
                    buttonClick={id === 0 ? () => setIsInviteFriend(true) : () => setIsTwoFactory(true)}
                  />
                );
              })}
            </div>

            {/*<Suspense fallback={<CustomParagraph>Загрузка отзывов...</CustomParagraph>}>*/}
            {/*  <ReviewsLoader userId={String(user.id)} accessToken={accessToken} />*/}
            {/*</Suspense>*/}
          </div>

          <div className={styles.advertising}>
            {advertising.map((item, id) => {
              return (
                <Advertising
                  {...item}
                  key={id}
                  buttonClick={id === 0 ? () => setIsInviteFriend(true) : () => setIsTwoFactory(true)}
                />
              );
            })}
          </div>
        </section>
      </div>
    </>
  );
}
