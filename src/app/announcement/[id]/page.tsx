'use client';
import classNames from 'classnames';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { SyntheticEvent, useContext, useEffect, useRef, useState } from 'react';
import { toast } from 'react-toastify';

import styles from './Announcement.module.scss';
import { AnnouncementSkeleton } from './components/AnnouncementSkeleton';
import { getServerToken } from '@/api';
import { getAnnouncementInfo } from '@/api/announcement/announcement';
import { getMyPurchases, getMySales } from '@/api/products/products';
import { EmitEventEnum, SubscribeEventEnum } from '@/app/api/chat/events';
import ChatMessagesForAnnouncements from '@/app/chat/components/ChatMessagesForAnnouncements/ChatMessagesForAnnouncements';
import { MessageTypeEnum } from '@/app/chat/types';
import { getCurrentUserId } from '@/app/chat/utils/getCurrentUserId';
import { SocketContext } from '@/app/wrapper';
import { CustomButton } from '@/components/CustomButton';
import { CustomCaption } from '@/components/CustomCaption';
import { CustomParagraph } from '@/components/CustomParagraph';
import { CustomTitle } from '@/components/CustomTitle';
import { PayInfoLabel } from '@/components/PayInfoLabel';
import SellerCard from '@/components/SellerCard';
import { useChatLogic, useHandleCreateChat, useSendMessage } from '@/hooks/chat';
import { usePurchaseTimers } from '@/hooks/chat/usePurchaseTimers';
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import { setIsAuthPortal } from '@/store/slices/auth/authSlice';
import { selectIsUserAuth } from '@/store/slices/auth/isUserAuthSlice';
import {
  selectCurrentChatId,
  selectIsMobileProductChatOpened,
  setCurrentChatId,
  setIsDisputeStarted,
  setIsMobileProductChatOpened,
} from '@/store/slices/chat/chatSlice';
import {
  selectCurrentProduct,
  selectEndDateTimeFromServer,
  selectIsPurchaseProcess,
  setCurrentProduct,
  setEndDateTimeFromServer,
  setIsPaymentPortal,
  setIsPurchaseProcess,
  setTotalPrice,
} from '@/store/slices/payments/paymentsSlice';
import { authedUser } from '@/store/slices/user/userSlice';

import CloseIcon from '@/assets/icons/CloseIcon.svg';

interface User {
  id: number;
  name: string;
  avatar: string | null;
}

interface Message {
  id: string;
  senderId: string;
  text: string;
  createdAt: string;
  chatId: string;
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
  product?: {
    id: number;
    title: string;
  } | null;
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
  const socket = useContext(SocketContext);
  const isAuth = useAppSelector(selectIsUserAuth);

  const user = useAppSelector(authedUser);
  const router = useRouter();
  const product = useAppSelector(selectCurrentProduct);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const fullImage = useRef<HTMLImageElement | null>(null);

  const [pendingMessage, setPendingMessage] = useState<string | null>(null);
  const [userID, setUserID] = useState<string | null>(null);
  const isMobileProductChatOpened = useAppSelector(selectIsMobileProductChatOpened);

  const [messages, setMessages] = useState<Message[]>([]);

  const images = product && product.image.split(',');
  const isUserOwner = user?.id === product?.owner.id;
  const productId = product?.id ?? null;

  const currentChatId = useAppSelector(selectCurrentChatId);
  const [chatOwnerWithCustomer, setСhatOwnerWithCustomer] = useState<any>(null);

  const [mySales, setMySales] = useState<any>(null);

  const isPurchaseProcess = useAppSelector(selectIsPurchaseProcess);

  const endDateTimeFromServer = useAppSelector(selectEndDateTimeFromServer);

  const { startHeartbeat, stopHeartbeat } = useChatLogic();
  const handleCreateChat = useHandleCreateChat(userID, productId);

  const { sendMessage, newCreatedChatId } = useSendMessage({
    setPendingMessage,
    product,
    userID,
    handleCreateChat,
  });

  const { time } = usePurchaseTimers(endDateTimeFromServer);

  const handleChatBtn = () => {
    if (!isAuth) {
      dispatch(setIsAuthPortal(true));
    } else {
      dispatch(setIsMobileProductChatOpened(true));
    }
  };

  useEffect(() => {
    if (isMobileProductChatOpened) {
      document.body.style.overflow = 'hidden';
      window.scrollTo({
        top: 0,
      });
    } else {
      document.body.style.overflow = 'auto';
    }

    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [isMobileProductChatOpened]);

  useEffect(() => {
    if (socket && currentChatId) {
      socket.emit(EmitEventEnum.ActivateChat, { chatId: currentChatId });
      startHeartbeat(currentChatId);
      socket.emit(EmitEventEnum.GetChat, { chatId: currentChatId });
    }

    return () => {
      if (socket && currentChatId) {
        stopHeartbeat();
        socket.emit(EmitEventEnum.DeactivateChat, { chatId: currentChatId });
        dispatch(setIsDisputeStarted(false));
      }
    };
  }, [currentChatId, socket]);

  useEffect(() => {
    const fetchUserID = async () => {
      try {
        const id = await getCurrentUserId();
        setUserID(String(id));
      } catch (e) {
        console.warn('Failed to get user ID (non-critical):', e);
        setUserID(null);
      }
    };

    // Запускаем обе операции параллельно
    fetchUserID();
    getInfo();
  }, []);

  useEffect(() => {
    if (isUserOwner && !!productId) {
      getSalesInfo();
    } else {
      getPurchasesInfo();
    }
  }, [isUserOwner, productId]);

  const getInfo = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const { id } = await params;

      try {
        // Пытаемся получить токен
        const {
          data: { accessToken },
        } = await getServerToken();
        const data = await getAnnouncementInfo(id, accessToken);
        dispatch(setCurrentProduct(data.data.data));
        setUserID(String(data.data.data.ownerId)); // Из common-bugfixes
      } catch (tokenError: any) {
        // Если ошибка 401 или проблемы с токеном, пробуем получить данные без токена
        if (tokenError?.response?.status === 401 || tokenError?.message?.includes('token')) {
          console.warn('Token error, trying to fetch product without auth:', tokenError);
          try {
            const data = await getAnnouncementInfo(id); // Без токена, как в common-bugfixes
            dispatch(setCurrentProduct(data.data.data));
            setUserID(String(data.data.data.ownerId));
          } catch (noAuthError) {
            console.error('Failed to fetch product without auth:', noAuthError);
            setError('Не удалось загрузить информацию о товаре');
          }
        } else {
          throw tokenError;
        }
      }
    } catch (e: any) {
      console.error('Error fetching product info:', e);
      setError('Произошла ошибка при загрузке товара');
    } finally {
      setIsLoading(false);
    }
  };

  const getSalesInfo = async () => {
    try {
      const {
        data: { accessToken },
      } = await getServerToken();
      const { data } = await getMySales(accessToken);
      const sales = data.data;
      const currentSale = sales.find((sale: any) => sale.id === product?.id);

      if (currentSale && !!currentSale.confirmation) {
        dispatch(setIsPurchaseProcess(true));
      } else {
        dispatch(setIsPurchaseProcess(false));
      }

      if (currentSale && currentSale.confirmation?.type === 'in_progress') {
        const endDate = currentSale.confirmation?.endDate;
        dispatch(setEndDateTimeFromServer(endDate));
      } else {
        dispatch(setEndDateTimeFromServer(null));
      }

      setMySales(sales);
    } catch (e: any) {
      console.warn('Error fetching sales info (non-critical):', e);
      // Не блокируем UI при ошибке получения информации о продажах
      dispatch(setIsPurchaseProcess(false));
      dispatch(setEndDateTimeFromServer(null));
    }
  };

  const getPurchasesInfo = async () => {
    try {
      const {
        data: { accessToken },
      } = await getServerToken();
      const { data } = await getMyPurchases(accessToken);
      const purchases = data.data;
      const currentPurchase = purchases.find((purchase: any) => purchase.id === product?.id);

      if (currentPurchase && !!currentPurchase.confirmation) {
        dispatch(setIsPurchaseProcess(true));
      } else {
        dispatch(setIsPurchaseProcess(false));
      }

      if (currentPurchase && currentPurchase.confirmation?.type === 'in_progress') {
        const endDate = currentPurchase.confirmation?.endDate;
        dispatch(setEndDateTimeFromServer(endDate));
      } else {
        dispatch(setEndDateTimeFromServer(null));
      }
    } catch (e: any) {
      console.warn('Error fetching purchases info (non-critical):', e);
      // Не блокируем UI при ошибке получения информации о покупках
      dispatch(setIsPurchaseProcess(false));
      dispatch(setEndDateTimeFromServer(null));
    }
  };

  useEffect(() => {
    if (!userID || !product) {
      return;
    }

    if (!socket) {
      return;
    }

    socket.emit(SubscribeEventEnum.GetChats);

    const handleChatsResponse = (payload: ChatsGetResponse) => {
      if (payload.ok && payload.data) {
        const salesItem = mySales && mySales.find((sales: any) => sales.id === product.id);
        const isPurchaseProcess = salesItem && salesItem.id === product.id && salesItem.confirmation;
        // нужен для отображения чата с покупателем у продавца на страниц объявления,
        // отображается только в том случае, если начался процесс покупки
        const chatOwnerWithCustomer = payload.data.find((chat: Chat) => {
          const isChatExists = chat.product && Number(chat.product.id) === product.id;
          return isChatExists && isPurchaseProcess;
        });

        const currentChat = payload.data.find(
          (chat: Chat) => chat.product && Number(chat.product.id) === product.id,
        );

        // если чат существует и начат процесс покупки (будет использован для владельца продукта)
        if (chatOwnerWithCustomer) {
          setСhatOwnerWithCustomer(chatOwnerWithCustomer);
        } else {
          setСhatOwnerWithCustomer(null);
        }

        // если чат существует
        if (currentChat) {
          dispatch(setCurrentChatId(currentChat.id));
        } else {
          dispatch(setCurrentChatId(null));
        }
      } else {
        toast.error('Не удалось получить список чатов: ' + (payload.message || 'Неизвестная ошибка'));
      }
    };

    const handleChatCreated = (payload: ChatCreatedPayload) => {
      if (payload.ok) {
        const chatId = payload.data?.chat?.id || payload.data?.chatId || payload.data?.id;
        if (chatId) {
          dispatch(setCurrentChatId(String(chatId)));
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
        dispatch(setCurrentChatId(String(payload.data.chat.id)));
        setMessages(payload.data.messages);

        if (isUserOwner) {
          getSalesInfo();
        }
      }
    };

    const handleNewMessage = (payload: any) => {
      console.log('[ANNOUNCEMENT] Received message payload:', payload);

      // Handle both structures for chat ID
      const chatId = payload.data?.chat?.id || payload.data?.chatId;

      if (payload.ok && chatId) {
        console.log('[ANNOUNCEMENT] Emitting GetChat for chatId:', chatId);
        socket.emit(SubscribeEventEnum.GetChat, { chatId });
      } else {
        console.warn('[ANNOUNCEMENT] Invalid message payload or missing chat ID:', payload);
      }
    };

    const handleDisputeUpdate = () => {
      socket.emit(SubscribeEventEnum.GetChat, { chatId: currentChatId });
    };

    socket.on(SubscribeEventEnum.DisputeInitiated, handleDisputeUpdate);
    socket.on(SubscribeEventEnum.CreateMessage, handleNewMessage);
    socket.on(EmitEventEnum.NewMessage, handleNewMessage);
    socket.on(SubscribeEventEnum.GetChats, handleChatsResponse);
    socket.on(EmitEventEnum.GetChat, handleChatData);
    socket.on(EmitEventEnum.NewChatConversation, handleChatCreated);

    return () => {
      socket.off(SubscribeEventEnum.DisputeInitiated, handleDisputeUpdate);
      socket.off(SubscribeEventEnum.CreateMessage, handleNewMessage);
      socket.off(EmitEventEnum.NewMessage, handleNewMessage);
      socket.off(SubscribeEventEnum.GetChats, handleChatsResponse);
      socket.off(EmitEventEnum.GetChat, handleChatData);
      socket.off(EmitEventEnum.NewChatConversation, handleChatCreated);
    };
  }, [userID, product, currentChatId, pendingMessage, socket, mySales]);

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

  const handleBuyProduct = () => {
    dispatch(setTotalPrice(product!.price));
    dispatch(setIsPaymentPortal(true));
  };

  const renderActionButton = () => {
    if (isUserOwner) {
      if (product?.canEdit) {
        return (
          <CustomButton
            type="button"
            theme="outline2"
            className={styles.btn}
            onClick={() => {
              router.push(`${product?.id}/edit`);
            }}
          >
            Редактировать
          </CustomButton>
        );
      }
    } else {
      if (product?.canBuy) {
        return (
          <CustomButton type="button" theme="tertiary" className={styles.btn} onClick={handleBuyProduct}>
            Купить
          </CustomButton>
        );
      }
    }
  };

  const renderChatButton = () => {
    if (isUserOwner || !userID || isMobileProductChatOpened) return null;

    return (
      <CustomButton type="button" className={styles.chatButton} onClick={handleChatBtn}>
        Написать продавцу
      </CustomButton>
    );
  };

  const isChatShown = userID && ((isUserOwner && chatOwnerWithCustomer) || !isUserOwner);

  if (isLoading) {
    return <AnnouncementSkeleton />;
  }

  if (error) {
    return (
      <main>
        <div className={styles.container}>
          <div className={styles.content}>
            <div style={{ textAlign: 'center', padding: '60px 20px', color: 'white' }}>
              <h2 style={{ color: '#ff6b6b', marginBottom: '16px' }}>Ошибка загрузки</h2>
              <p style={{ marginBottom: '24px', color: 'rgba(255, 255, 255, 0.8)' }}>{error}</p>
              <button
                onClick={() => {
                  setError(null);
                  getInfo();
                }}
                style={{
                  background: '#007bff',
                  color: 'white',
                  border: 'none',
                  padding: '12px 24px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '14px',
                }}
              >
                Попробовать снова
              </button>
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (!product) {
    return <AnnouncementSkeleton />;
  }

  return (
    <main>
      <div className={styles.container}>
        <div className={styles.content}>
          {images && !!images.length && (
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
              {product?.title}
            </CustomTitle>
            <div className={styles.description}>
              <CustomCaption as="c1" className={styles.label}>
                Описание
              </CustomCaption>
              <CustomParagraph as="b2" className={styles.descriptionText}>
                {product?.description}
              </CustomParagraph>
            </div>
            {!!product?.filterValues?.length && (
              <div className={styles.categoriesList}>
                {product?.filterValues.map((field) => (
                  <div key={field.id} className={styles.categoryItem}>
                    <CustomCaption as="c1" className={styles.categoryName}>
                      {field.categoryFilter.name}
                    </CustomCaption>
                    <CustomParagraph as="b2" className={styles.categoryValue}>
                      {field.stringValue || field.numberValue}
                    </CustomParagraph>
                  </div>
                ))}
              </div>
            )}

            <div className={styles.label}>Продавец</div>
            {product?.owner && <SellerCard owner={product.owner} />}
          </div>
          <div className={styles.footer}>
            <PayInfoLabel className={styles.footerPrice} sum={`${product?.price}`} />
            {renderActionButton()}
            {renderChatButton()}
          </div>
        </div>
        {isChatShown && (
          <div
            className={classNames(
              styles.chatContainer,
              { [styles.chatContainerMobileOpened]: isMobileProductChatOpened },
              { [styles.chatContainerMobileClosed]: !isMobileProductChatOpened },
            )}
          >
            {product?.owner && (
              <ChatMessagesForAnnouncements
                chat={{
                  id: (currentChatId as string) || (newCreatedChatId as string),
                  name: isUserOwner
                    ? chatOwnerWithCustomer?.customer.name || ''
                    : product?.owner.name || '',
                  avatar: isUserOwner
                    ? chatOwnerWithCustomer?.customer.avatar || ''
                    : product?.owner.avatar || '',
                  messages,
                  customerId: Number(userID),
                  owner: {
                    id: product?.owner.id,
                    name: product?.owner.name,
                    avatar: product?.owner.avatar || '',
                    online: isUserOwner ? chatOwnerWithCustomer?.customer.online : product?.owner.online,
                  },
                  chatType: 'product_chat',
                }}
                onBack={() => dispatch(setIsMobileProductChatOpened(false))}
                sendMessage={sendMessage}
                timer={time}
                isPurchaseProcess={isPurchaseProcess}
              />
            )}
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
