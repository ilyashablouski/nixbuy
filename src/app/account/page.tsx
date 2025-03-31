"use client";

import {ChangeEvent, useState} from "react";

import styles from "./account.module.scss";
// import Notification from "./component/Notification";
import { ForgetPassword } from "./component/ForrgetPassword";
import { FriendForm } from "./component/FriendForm";
import { Notification } from "./component/Notification";
import { TwoFacroty } from "./component/TwoFactor";
import {getServerToken} from "@/api";
import { AccountHeader } from "@/components/AccountPage/AccountHeader";
import { Advertising } from "@/components/AccountPage/Advertising";
import { Comment } from "@/components/AccountPage/Comment";
import { useAppDispatch, useAppSelector } from "@/store/hooks/hooks";
import { authedUser, updateUserAvatar } from "@/store/slices/user/userSlice";

import ArrowIcon from "@/assets/icons/arrows/Arrow.svg";

// тестовые данные (комментарии)
const comments = [
  {
    text: "Сделал всё по красоте, не первый раз обращаюсь к этому продавцу. Всем советую ребят, всё делает быстро и качественно. Спасибо.",
    subText: "☑️170 ГЕМОВ BRAWL STARS на твой аккаунт☑️",
    senderName: "ShadowFox",
    senderTime: "12:37",
    senderDate: "13 марта 2025 ",
    countOfStars: 3,
  },
  {
    text: "Всё ок",
    subText: "☑️170 ГЕМОВ BRAWL STARS на твой аккаунт☑️",
    senderName: "ShadowFox",
    senderTime: "12:37",
    senderDate: "13 марта 2025 ",
    countOfStars: 5,
  },
  {
    text: "Сделал всё по красоте, не первый раз обращаюсь к этому продавцу. Всем советую ребят, всё делает быстро и качественно. Спасибо.",
    subText: "☑️170 ГЕМОВ BRAWL STARS на твой аккаунт☑️",
    senderName: "ShadowFox",
    senderTime: "12:37",
    senderDate: "13 марта 2025 ",
    countOfStars: 3,
  },
];

const advertising = [
  {
    title: "🌟 Пригласи своих друзей и зарабатывайте вместе!",
    text: `Получи 5% от первой покупки нового пользователя и 1% от всех
              последующих его покупок! 🎁`,
    buttonText: "Пригласить друга",
    theme: "secondary" as const,
  },
  {
    title: "⚠️ Добавь двухфакторную аутентификацию",
    text: ` Двухэтапная аутентификация повышает безопасность и защищает
              учётные записи от несанкционированного доступа.`,
    buttonText: "Защитить профиль",
    theme: "tertiary" as const,
  },
];

export default function Account() {
  const [IsPasswordForgot, setIsPasswordForgot] = useState(false);
  const [isInviteFriend, setIsInviteFriend] = useState(false);
  const [isTwoFactory, setIsTwoFactory] = useState(false);
  const [isNotification, setIsNotification] = useState(false);

  const dispatch = useAppDispatch();
  const user = useAppSelector(authedUser);

  const handleAvatarChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      try {
        const reader = new FileReader();
        reader.readAsDataURL(file);

        reader.onload = async () => {
          const base64Avatar = reader.result?.toString().split(',')[1];
          const {data: { accessToken }} = await getServerToken();
          console.log('accessToken:', accessToken);
          console.log('base64Avatar:', base64Avatar);

          if (base64Avatar && accessToken) {
            //Todo: finish after correct avatar endpoint
            // await updateProfile({ avatar: base64Avatar }, accessToken);

            dispatch(updateUserAvatar(base64Avatar));
          }
        };

        reader.onerror = (error) => {
          console.error('Error reading file:', error);
          // Здесь можно добавить обработку ошибки (например, показать уведомление)
        };
      } catch (error) {
        console.error('Error uploading avatar:', error);
        // Здесь можно добавить обработку ошибки
      }
    }
  };

  return (
    <>
      {isInviteFriend ? (
        <FriendForm onClouse={() => setIsInviteFriend(false)} />
      ) : null}
      {isTwoFactory ? (
        <TwoFacroty onClouse={() => setIsTwoFactory(false)} />
      ) : null}
      {isNotification ? (
        <Notification onClouse={() => setIsNotification(false)} />
      ) : null}
      {IsPasswordForgot ? (
        <ForgetPassword onClouse={() => setIsPasswordForgot(false)} />
      ) : null}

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
              <button onClick={() => setIsPasswordForgot(true)}>
                Изменить пароль <ArrowIcon />
              </button>
              <button onClick={() => setIsNotification(true)}>
                Уведомления
                <div className={styles.buttons__wrapper}>
                  <div className={styles.buttons__second}>Вкл.</div>
                  <ArrowIcon />
                </div>
              </button>
            </div>

            <div className={styles.advertising_adaptive}>
              {advertising.map((item, id) => {
                return (
                  <Advertising
                    buttonClick={() => setIsInviteFriend(true)}
                    {...item}
                    key={id}
                  />
                );
              })}
            </div>

            <div className={styles.reviews}>
              <div className={styles.reviews__header}>Отзывы</div>
              {comments.map((item, id, arr) => {
                return (
                  <Comment
                    {...item}
                    key={id}
                    isBorder={arr.length !== id + 1}
                  />
                );
              })}
            </div>
          </div>

          <div className={styles.advertising}>
            {advertising.map((item, id) => {
              return (
                <Advertising
                  {...item}
                  key={id}
                  buttonClick={() => setIsInviteFriend(true)}
                />
              );
            })}
          </div>
        </section>
      </div>
    </>
  );
}
