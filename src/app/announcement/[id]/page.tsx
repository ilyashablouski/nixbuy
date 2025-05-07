"use client";
import Image from 'next/image';
import { SyntheticEvent, useEffect, useRef, useState } from 'react';
import { toast } from 'react-toastify';

import styles from './Announcement.module.scss';
import { getAnnouncementInfo } from '@/api/announcement/announcement';
import { EmitEventEnum, SubscribeEventEnum } from '@/app/api/chat/events';
import { getSocket } from '@/app/api/chat/socket';
import ChatMessagesForAnnouncements from '@/app/chat/components/ChatMessagesForAnnouncements/ChatMessagesForAnnouncements';
import { getCurrentUserId } from '@/app/chat/utils/getCurrentUserId';
import { IAnnouncementInfo } from '@/app/create-announcement/types';
import { CustomButton } from '@/components/CustomButton';
import { CustomTitle } from '@/components/CustomTitle';
import { PayInfoLabel } from '@/components/PayInfoLabel';
import { Rating } from '@/components/Rating';
import { UserAvatar } from '@/components/UserAvatar';
import { useSocketMessages } from '@/hooks/chat/useChatMessages';
import { useHandleCreateChat } from '@/hooks/chat/useHandleCreateChat';
import { useAppSelector } from '@/store/hooks/hooks';
import { authedUser } from '@/store/slices/user/userSlice';
import { getDayOfDate, getTransformedMonth, getYear } from '@/utils/dates';

import CloseIcon from "@/assets/icons/CloseIcon.svg";

interface IProps {
  params: Promise<{ id: string }>;
}

export default function Announcement({ params }: IProps) {
  const [product, setProduct] = useState<IAnnouncementInfo | null>(null);
  const user = useAppSelector(authedUser);
  const fullImage = useRef<HTMLImageElement | null>(null);

  const [currentChatId, setCurrentChatId] = useState<string | null>(null);
  const [chatCreated, setChatCreated] = useState(false);
  const [userID, setUserID] = useState<string | null>(null); // Состояние для userID

  const images = product && product.image.split(",");
  const isUserOwner = user?.id === product?.owner.id;

  useSocketMessages();
  const handleCreateChat = useHandleCreateChat(true, userID); // Передаём userID

  useEffect(() => {
    const fetchUserID = async () => {
      try {
        const id = await getCurrentUserId();
        setUserID(String(id)); 
        console.log('Получен userID:', id, 'как строка:', String(id));
      } catch (error) {
        console.error('Ошибка получения userID:', error);
        setUserID(null);
      }
    };
    fetchUserID();
  }, []);

  useEffect(() => {
    getInfo();
  }, []);

  const getInfo = async () => {
    try {
      const { id } = await params;
      const data = await getAnnouncementInfo(id);
      setProduct(data.data.data)
    } catch (e) {
      console.log(e)
    }
  }

  const getUserCreateDate = (date: string) => {
    const day = getDayOfDate(date);
    const year = getYear(date);
    const transformedMonth = getTransformedMonth(date);

    return `${day} ${transformedMonth} ${year}`;
  };

  const onOpenFullImage = (e: SyntheticEvent<HTMLImageElement>) => {
    const imagePath = e.currentTarget.src;

    if (fullImage.current) {
      const body = fullImage.current.parentElement!.parentElement;

      fullImage.current.style.backgroundImage = 'url(' + imagePath + ')';
      fullImage.current.style.display = 'block';
      body!.scrollIntoView();
      body!.style.overflow = 'hidden';
    }
  }

  const onCloseFullImage = () => {
    if (fullImage.current) {
      fullImage.current.style.display = 'none';
      fullImage.current.parentElement!.parentElement!.style.overflow = 'visible';
    }
  }

  const sendMessage = (text: string) => {
    const socket = getSocket();
    if (!socket || !socket.connected) {
      toast.error('Соединение не установлено');
      return;
    }

    console.log('sendMessage вызван с текстом:', text);
    console.log('currentChatId:', currentChatId, 'chatCreated:', chatCreated, 'product?.owner:', product?.owner, 'userID:', userID);

    if (!userID) {
      toast.error('Пользователь не авторизован или ID не получен');
      return;
    }

    if (!currentChatId && !chatCreated && product?.owner) {
      const ownerUser = {
        id: product.owner.id,
        name: product.owner.name,
        avatar: product.owner.avatar || '',
      };
      console.log('Вызываем handleCreateChat с ownerUser:', ownerUser, 'и userID:', userID);
      handleCreateChat(ownerUser);
      return;
    }

    if (currentChatId) {
      const messagePayload = {
        chatId: currentChatId,
        senderId: userID, // Используем userID из состояния
        text: text || undefined,
      };
      console.log('Отправляем CreateMessage для существующего чата:', messagePayload);
      socket.emit(SubscribeEventEnum.CreateMessage, messagePayload);
    }
  };

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const handleChatCreated = (payload: { ok: boolean; data?: { chatId: string }; message?: string }) => {
      console.log('Получено событие chat:new:conversation в Announcement:', payload);
      if (payload.ok && payload.data?.chatId) {
        setCurrentChatId(payload.data.chatId);
        setChatCreated(true);
        console.log('Установлен currentChatId:', payload.data.chatId);
        socket.emit(SubscribeEventEnum.GetMessages, { chatId: payload.data.chatId });
      } else {
        console.error('Ошибка создания чата:', payload?.message);
      }
    };

    socket.on(EmitEventEnum.NewChatConversation, handleChatCreated);

    return () => {
      socket.off(EmitEventEnum.NewChatConversation, handleChatCreated);
    };
  }, [product?.owner]);

  const renderActionButton = () => {
    if (isUserOwner) {
      return (
        <CustomButton
          type="button"
          theme="outline2"
          className={styles.btn}
        >
          Редактировать
        </CustomButton>
      )
    }

    return (
      <CustomButton
        type="button"
        theme="tertiary"
        className={styles.btn}
      >
        Купить
      </CustomButton>
    )
  }

  if (!product) {
    return;
  }

  return (
    <main>
      <div className={styles.container}>
      <div className={styles.content}>
        {!!images!.length && (
          <div className={styles.gallery}>
            <Image
              src={images![0]}
              alt="Карточка товара"
              height={200}
              width={676}
              className={styles.galleryMain}
              onClick={onOpenFullImage}
            />
            <div className={styles.galleryOthers}>
              {images!.map((image, ind) => {
                if (ind === 0) {
                  return null;
                }
                return (
                  <Image
                    key={`image-${ind}`}
                    src={image}
                    width={102}
                    height={54}
                    alt="Карточка товара"
                    onClick={onOpenFullImage}
                  />
                )
              })}
            </div>
          </div>
        )}
        <div>
          <CustomTitle as="h2" className={styles.pageTitle}>
            {product.title}
          </CustomTitle>
          <div className={styles.description}>
            <div className={styles.label}>Описание</div>
            <p className={styles.descriptionText}>
              {product.description}
            </p>
          </div>
          {!!product.customFields?.length && (
            <div className={styles.categoriesList}>
              {product.customFields.map((field) => (
                <div key={field.id} className={styles.categoryItem}>
                  <div className={styles.categoryName}>{field.label}</div>
                  <div className={styles.categoryValue}>{field.value}</div>
                </div>
              ))}
            </div>
          )}
          <div className={styles.seller}>
            <div className={styles.label}>Продавец</div>
            <div className={styles.sellerContainer}>
              <UserAvatar userImg={product.owner.avatar} userName={product.owner.name} radius={68} />
              <div>
                <p className={styles.sellerName}>{product.owner.name}</p>
                <div className={styles.sellerInfo}>
                  <div className={styles.sellerInfoItem}>
                    <Rating rating={product.owner.rating} />
                  </div>
                  <div className={styles.sellerInfoItem}>на Nixbuy с {getUserCreateDate(product.owner.createdAt)}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className={styles.footer}>
          <PayInfoLabel className={styles.footerPrice} sum={`${product.price}`} />
          {renderActionButton()}
        </div>
      </div>
      <div ref={fullImage} className={styles.fullImage}>
        <CustomButton
          theme="imageOutline"
          className={styles.closeBtn}
          onClick={onCloseFullImage}
        >
          <CloseIcon className={styles.closeIcon} />
        </CustomButton>
      </div>
      {!isUserOwner && userID && (
        <div className={styles.chatContainer}>
            <ChatMessagesForAnnouncements
              chat={{
                id: currentChatId as string,
                name: product.owner.name,
                avatar: product.owner.avatar || '',
                messages: [],
                customerId: Number(userID),
                owner: {
                  id: product.owner.id,
                  name: product.owner.name,
                  avatar: product.owner.avatar || '',
                },
              }}
              onBack={() => {}}
              sendMessage={sendMessage}
            />
        </div>
      )}
      </div>
    </main>
  );
}