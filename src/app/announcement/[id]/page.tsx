'use client';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { SyntheticEvent, useEffect, useRef, useState } from 'react';
import { toast } from 'react-toastify';

import styles from './Announcement.module.scss';
import { getAnnouncementInfo } from '@/api/announcement/announcement';
import { EmitEventEnum, SubscribeEventEnum } from '@/app/api/chat/events';
import { getSocket } from '@/app/api/chat/socket';
import ChatMessagesForAnnouncements from '@/app/chat/components/ChatMessagesForAnnouncements/ChatMessagesForAnnouncements';
import { MessageTypeEnum } from '@/app/chat/types';
import { getCurrentUserId } from '@/app/chat/utils/getCurrentUserId';
import { IAnnouncementInfo } from '@/app/create-announcement/types';
import { CustomButton } from '@/components/CustomButton';
import { CustomTitle } from '@/components/CustomTitle';
import { PayInfoLabel } from '@/components/PayInfoLabel';
import { Rating } from '@/components/Rating';
import { UserAvatar } from '@/components/UserAvatar';
import {
  useSendMessage,
  useSendSystemMessage,
  useHandlePurchase,
  useHandleCreateChat,
  useSocketMessages,
  useTimer,
} from '@/hooks/chat';
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import { setIsPaymentPortal, setTotalPrice } from '@/store/slices/payments/paymentsSlice';
import { authedUser } from '@/store/slices/user/userSlice';
import { getDayOfDate, getTransformedMonth, getYear } from '@/utils/dates';

import CloseIcon from '@/assets/icons/CloseIcon.svg';

interface User {
  id: number;
  name: string;
  email: string;
  avatar: string | null;
  blocked: boolean;
}

interface Message {
  senderId: number;
  text: string;
  createdAt: string;
}

interface Chat {
  chatType: string;
  customer: User;
  id: string;
  message: Message | null;
  product: { id: string } | null;
  unreadCount: number;
}

interface ChatsGetResponse {
  ok: boolean;
  data: Chat[];
  message?: string;
}

interface ChatData {
  id: string;
}

interface ChatGetResponse {
  ok: boolean;
  data: {
    chat: ChatData;
    messages: Message[];
    lastId: number;
  };
  message?: string;
}

interface IProps {
  params: Promise<{ id: string }>;
}

interface ChatCreatedPayload {
  ok: boolean;
  data: {
    chat?: { id: string | number };
    chatId?: string | number;
    id?: string | number;
    customerId?: number;
  };
  message?: string;
}

export default function Announcement({ params }: IProps) {
  const dispatch = useAppDispatch();
  const user = useAppSelector(authedUser);
  const router = useRouter();
  const [product, setProduct] = useState<IAnnouncementInfo | null>(null);
  const fullImage = useRef<HTMLImageElement | null>(null);

  const [currentChatId, setCurrentChatId] = useState<string | null>(null);
  const [pendingMessage, setPendingMessage] = useState<string | null>(null);
  const [userID, setUserID] = useState<string | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [operatorCheck, setOperatorCheck] = useState(false);
  const [insurance, setInsurance] = useState(false);

  const images = product && product.image.split(',');
  const isUserOwner = user?.id === product?.owner.id;

  useSocketMessages(userID);
  const handleCreateChat = useHandleCreateChat(true, userID);

  const sendSystemMessage = useSendSystemMessage({
    currentChatId,
    setCurrentChatId,
    product,
    userID,
    dispatch,
  });

  const handlePurchase = useHandlePurchase({
    product,
    sendSystemMessage,
    userID,
  });

  const sendMessage = useSendMessage({
    currentChatId,
    setPendingMessage,
    product,
    userID,
    dispatch,
    handleCreateChat,
  });

  const { timer, timerDuration } = useTimer({
    initialDuration: operatorCheck ? 5 : 0,
    onTimerEnd: () => { },
    operatorCheck,
    currentChatId,
    sendSystemMessage,
    insurance,
    productTitle: product?.title || 'Продукт',
    price: product?.price || 0,
  });

  useEffect(() => {
    const fetchUserID = async () => {
      try {
        const id = await getCurrentUserId();
        setUserID(String(id));
      } catch {
        setUserID(null);
      }
    };
    fetchUserID();
    getInfo();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const getInfo = async () => {
    try {
      const { id } = await params;
      const data = await getAnnouncementInfo(id);
      setProduct(data.data.data);
    } catch (e) {
      console.log(e);
    }
  };

  // Проверка существующего чата 
  useEffect(() => {
    const checkExistingChat = async () => {
      if (!userID || !product || isUserOwner) {
        return;
      }

      const socket = getSocket();
      if (!socket) {
        toast.error('Соединение не установлено');
        return;
      }

      socket.emit(SubscribeEventEnum.GetChats);
      socket.on(SubscribeEventEnum.GetChats, (payload: ChatsGetResponse) => {
        if (payload.ok && payload.data) {
          const existingChat = payload.data.find((chat: Chat) => {
            const isSellerCustomer = chat.customer && chat.customer.id === Number(product.owner.id);
            const isBuyerSender = chat.message && chat.message.senderId === Number(userID);
            return isSellerCustomer && isBuyerSender;
          });

          if (existingChat) {
            setCurrentChatId(existingChat.id);
            socket.emit('chat:get', { chatId: existingChat.id });
          }
        } else {
          toast.error('Не удалось получить список чатов: ' + (payload.message || 'Неизвестная ошибка'));
        }
      });

      return () => {
        socket.off(SubscribeEventEnum.GetChats);
      };
    };

    checkExistingChat();
  }, [userID, product, isUserOwner, handleCreateChat]);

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
  };

  const onCloseFullImage = () => {
    if (fullImage.current) {
      fullImage.current.style.display = 'none';
      fullImage.current.parentElement!.parentElement!.style.overflow = 'visible';
    }
  };

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const handleConfirmPurchase = (operatorCheck: boolean, insurance: boolean) => {
    setOperatorCheck(operatorCheck);
    setInsurance(insurance);
    handlePurchase(operatorCheck, insurance).then(() => {
      setIsModalOpen(false);
    });
  };

  const handleBuyProduct = () => {
    dispatch(setTotalPrice(product!.price));
    dispatch(setIsPaymentPortal(true));
  }

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const handleChatCreated = (payload: ChatCreatedPayload) => {
      if (payload.ok) {
        const chatId = payload.data?.chat?.id || payload.data?.chatId || payload.data?.id;
        if (chatId) {
          setCurrentChatId(String(chatId));
          socket.emit(SubscribeEventEnum.GetMessages, { chatId: String(chatId) });

          if (pendingMessage) {
            const messagePayload = {
              chatId: String(chatId),
              senderId: userID,
              text: pendingMessage,
              messageType: MessageTypeEnum.USER,
            };
            socket.emit(SubscribeEventEnum.CreateMessage, messagePayload);
            setPendingMessage(null);
          }
        } else {
          toast.error('Не удалось получить ID чата от сервера');
        }
      } else {
        toast.error('Ошибка создания чата: ' + (payload?.message || 'Неизвестная ошибка'));
      }
    };

    const handleChatData = (payload: ChatGetResponse) => {
      if (payload.ok && payload.data.chat.id) {
        setCurrentChatId(payload.data.chat.id);
      }
    };

    socket.on(EmitEventEnum.NewChatConversation, handleChatCreated);
    socket.on('chat:get', handleChatData);

    return () => {
      socket.off(EmitEventEnum.NewChatConversation, handleChatCreated);
      socket.off('chat:get', handleChatData);
    };
  }, [product?.owner, pendingMessage, userID, isUserOwner]);

  const renderActionButton = () => {
    if (isUserOwner) {
      return (
        <CustomButton
          type="button"
          theme="outline2"
          className={styles.btn}
          onClick={() => {
            router.push(`${product?.id}/edit`)
          }}
        >
          Редактировать
        </CustomButton>
      );
    }

    return (
      <CustomButton
        type="button"
        theme="tertiary"
        className={styles.btn}
        onClick={handleBuyProduct}
      >
        Купить
      </CustomButton>
    );
  };

  const renderChatButton = () => {
    if (isUserOwner || !userID || isChatOpen) return null;

    return (
      <CustomButton type="button" className={styles.chatButton} onClick={() => setIsChatOpen(true)}>
        Написать продавцу
      </CustomButton>
    );
  };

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
                  );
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
              <p className={styles.descriptionText}>{product.description}</p>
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
                    <div className={styles.sellerInfoItem}>
                      на Nixbuy с {getUserCreateDate(product.owner.createdAt!)}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className={styles.footer}>
            <PayInfoLabel className={styles.footerPrice} sum={`${product.price}`} />
            {renderActionButton()}
            {renderChatButton()}
          </div>
        </div>
        {/* {userID && (
          <div
            className={`${styles.chatContainerFullScreen} ${isChatOpen || isUserOwner ? styles.active : ''}`}
          >
            <ChatMessagesForAnnouncements
              chat={{
                id: currentChatId as string,
                name: isUserOwner ? 'Покупатель' : product.owner.name,
                avatar: isUserOwner ? '' : product.owner.avatar || '',
                messages: [],
                customerId: Number(userID),
                owner: {
                  id: product.owner.id,
                  name: product.owner.name,
                  avatar: product.owner.avatar || '',
                },
                chatType: 'product_chat',
              }}
              onBack={() => setIsChatOpen(false)}
              sendMessage={sendMessage}
              timer={timer}
              timerDuration={timerDuration}
            />
          </div>
        )} */}
        {!isUserOwner && userID && !isChatOpen && (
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
                chatType: 'product_chat',
              }}
              onBack={() => setIsChatOpen(false)}
              sendMessage={sendMessage}
              timer={timer}
              timerDuration={timerDuration}
            />
          </div>
        )}
      </div>
      <div ref={fullImage} className={styles.fullImage}>
        <CustomButton theme="imageOutline" className={styles.closeBtn} onClick={onCloseFullImage}>
          <CloseIcon className={styles.closeIcon} />
        </CustomButton>
      </div>
    </main>
  );
}