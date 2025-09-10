'use client';
import classNames from 'classnames';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { SyntheticEvent, useContext, useEffect, useRef, useState } from 'react';
import { toast } from 'react-toastify';

import styles from './Announcement.module.scss';
import { AnnouncementSkeleton } from './components/AnnouncementSkeleton';
import { getServerToken } from '@/api';
import { deleteAnnouncement, getAnnouncementInfo } from '@/api/announcement/announcement';
import { getMyPurchases, getMySales } from '@/api/products/products';
import { EmitEventEnum, SubscribeEventEnum } from '@/app/api/chat/events';
import { ChatMessages } from '@/app/chat/components';
import { getCurrentUserId } from '@/app/chat/utils/getCurrentUserId';
import { SocketContext } from '@/app/wrapper';
import { CustomButton } from '@/components/CustomButton';
import { CustomCaption } from '@/components/CustomCaption';
import { CustomParagraph } from '@/components/CustomParagraph';
import { CustomTitle } from '@/components/CustomTitle';
import { PayInfoLabel } from '@/components/PayInfoLabel';
import SellerCard from '@/components/SellerCard';
import { useChatLogic } from '@/hooks/chat';
import { useChatManager } from '@/hooks/chat/useChatManager';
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

// Используем тип из новой архитектуры
interface Chat {
  id: string;
  chatType: string;
  unreadCount: number;
  otherParticipantId: number;
  otherParticipant: {
    id: number;
    name: string;
    nameShort: string;
    online: boolean;
    avatar?: string | null;
  };
  message: any;
  product?: { id: string } | null;
  // Старые поля для совместимости
  customer?: User;
}

interface ChatsGetResponse {
  ok: boolean;
  data: Chat[];
  message?: string;
}

interface IProps {
  params: Promise<{ id: string }>;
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
  const [isDeleting, setIsDeleting] = useState(false);
  const fullImage = useRef<HTMLImageElement | null>(null);

  const [userID, setUserID] = useState<string | null>(null);
  const isMobileProductChatOpened = useAppSelector(selectIsMobileProductChatOpened);

  const images = product && product.image.split(',');
  const isUserOwner = user?.id === product?.owner.id;

  const currentChatId = useAppSelector(selectCurrentChatId);
  const [, setСhatOwnerWithCustomer] = useState<any>(null);

  const [mySales, setMySales] = useState<any>(null);

  const { startHeartbeat, stopHeartbeat } = useChatLogic();
  const { getOrCreateChatWithUser, isConnected } = useChatManager();

  const handleChatBtn = () => {
    if (!isAuth) {
      dispatch(setIsAuthPortal(true));
    } else {
      dispatch(setIsMobileProductChatOpened(true));
    }
  };

  // useEffect(() => {
  //   console.log('[MOBILE-CHAT-SCROLL]', {
  //     isMobileProductChatOpened,
  //     isAuth,
  //     userID,
  //     isChatShown: userID && ((isUserOwner && chatOwnerWithCustomer) || !isUserOwner),
  //     bodyOverflow: document.body.style.overflow
  //   });
  //
  //   if (isMobileProductChatOpened) {
  //     console.log('[MOBILE-CHAT-SCROLL] Setting overflow: hidden');
  //     document.body.style.overflow = 'hidden';
  //     document.body.classList.add('mobile-chat-opened');
  //     window.scrollTo({
  //       top: 0,
  //     });
  //   } else {
  //     console.log('[MOBILE-CHAT-SCROLL] Setting overflow: auto');
  //     document.body.style.overflow = 'auto';
  //     document.body.classList.remove('mobile-chat-opened');
  //   }
  //
  //   return () => {
  //     console.log('[MOBILE-CHAT-SCROLL] Cleanup - setting overflow: auto');
  //     document.body.style.overflow = 'auto';
  //     document.body.classList.remove('mobile-chat-opened');
  //   };
  // }, [isMobileProductChatOpened, isAuth, userID, isUserOwner, chatOwnerWithCustomer]);

  // Принудительно сбрасываем overflow после загрузки
  useEffect(() => {
    if (!isLoading) {
      console.log('[SCROLL-FIX] Page loaded, ensuring scrollable');
      document.body.style.overflow = 'auto';
    }
  }, [isLoading]);

  useEffect(() => {
    if (socket && currentChatId) {
      socket.emit(EmitEventEnum.ActivateChat, { chatId: currentChatId });
      startHeartbeat(currentChatId);
      // Данные чата и сообщения уже загружены через новый API
    }

    return () => {
      if (socket && currentChatId) {
        stopHeartbeat();
        socket.emit(EmitEventEnum.DeactivateChat, { chatId: currentChatId });
        dispatch(setIsDisputeStarted(false));
      }
    };
  }, [currentChatId, socket]);

  // Очищаем currentChatId при размонтировании компонента или смене продукта
  useEffect(() => {
    return () => {
      dispatch(setCurrentChatId(null));
    };
  }, [dispatch]);

  // Обработка создания чата при отправке первого сообщения
  useEffect(() => {
    if (!socket) return;

    const handleMessageCreate = (response: any) => {
      console.log('[Announcement] message:create response:', response);

      // Если чат был создан, обновляем currentChatId
      if (response?.data?.chat?.id && !currentChatId) {
        dispatch(setCurrentChatId(response.data.chat.id));
        // Запрашиваем список чатов для обновления
        socket.emit(SubscribeEventEnum.GetChats);
      }
    };

    socket.on('message:create', handleMessageCreate);

    return () => {
      socket.off('message:create', handleMessageCreate);
    };
  }, [socket, currentChatId, dispatch]);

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
    if (isUserOwner && product?.id) {
      getSalesInfo();
    } else {
      getPurchasesInfo();
    }
  }, [isUserOwner, product?.id]);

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
      } catch (tokenError: any) {
        // Если ошибка 401 или проблемы с токеном, пробуем получить данные без токена
        if (tokenError?.response?.status === 401 || tokenError?.message?.includes('token')) {
          console.warn('Token error, trying to fetch product without auth:', tokenError);
          try {
            const data = await getAnnouncementInfo(id); // Без токена, как в common-bugfixes
            dispatch(setCurrentProduct(data.data.data));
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
    if (!userID || !product || !socket) {
      return;
    }

    // Сбрасываем текущий чат при смене продукта
    dispatch(setCurrentChatId(null));

    // Запрашиваем список чатов для всех пользователей
    socket.emit(SubscribeEventEnum.GetChats);

    const handleGetOrCreateWithUser = (payload: any) => {
      if (payload.ok && payload.data?.chat) {
        dispatch(setCurrentChatId(payload.data.chat.id));
      }
    };

    const handleChatsResponse = (payload: ChatsGetResponse) => {
      console.log('[GetChats] Response:', payload);
      console.log('[GetChats] Looking for chat with:', {
        productId: product?.id,
        ownerId: product?.owner.id,
        isUserOwner,
      });

      if (payload.ok && payload.data) {
        // Для владельца
        if (isUserOwner) {
          const salesItem = mySales?.find((sales: any) => sales.id === product.id);
          const isPurchaseProcess = salesItem?.confirmation;

          if (isPurchaseProcess) {
            const chatOwnerWithCustomer = payload.data.find((chat: Chat) => chat.customer);
            if (chatOwnerWithCustomer) {
              setСhatOwnerWithCustomer(chatOwnerWithCustomer);
              dispatch(setCurrentChatId(chatOwnerWithCustomer.id));
            }
          }
        } else {
          // Для не-владельца проверяем, есть ли чат с этим продавцом
          // Чат может быть как по этому продукту, так и по другому
          const existingChat = payload.data.find((chat: any) => {
            console.log('[GetChats] Checking chat:', {
              chatId: chat.id,
              otherParticipantId: chat.otherParticipantId,
              productOwnerId: product.owner.id,
              chatProduct: chat.product,
              currentProductId: product.id,
            });

            // Проверяем, что это чат с нужным продавцом
            const isChatWithSeller =
              chat.otherParticipantId === product.owner.id ||
              chat.otherParticipant?.id === product.owner.id;

            // Если есть product в чате, проверяем что это нужный продукт
            // Если нет product, это может быть общий чат с продавцом
            const isCorrectProduct = !chat.product || chat.product?.id === product.id;

            return isChatWithSeller && isCorrectProduct;
          });

          if (existingChat) {
            console.log('[GetChats] Found existing chat:', existingChat.id);
            dispatch(setCurrentChatId(existingChat.id));
            // Запрашиваем сообщения для найденного чата
            socket.emit(SubscribeEventEnum.GetMessages, { chatId: existingChat.id });
          } else {
            console.log(
              '[GetChats] No existing chat found for product:',
              product.id,
              'with seller:',
              product.owner.id,
            );
          }
        }
      }
    };

    socket.on('chats:getOrCreateWithUser', handleGetOrCreateWithUser);
    socket.on(SubscribeEventEnum.GetChats, handleChatsResponse);

    return () => {
      socket.off('chats:getOrCreateWithUser', handleGetOrCreateWithUser);
      socket.off(SubscribeEventEnum.GetChats, handleChatsResponse);
    };
  }, [
    userID,
    product?.id,
    product?.owner.id,
    socket,
    mySales,
    isConnected,
    getOrCreateChatWithUser,
    isUserOwner,
    dispatch,
  ]);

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

  const handleDeleteProduct = async () => {
    if (!product?.id || isDeleting) return;

    const confirmed = window.confirm(
      'Вы уверены, что хотите удалить это объявление? Это действие необратимо.',
    );
    if (!confirmed) return;

    try {
      setIsDeleting(true);
      const {
        data: { accessToken },
      } = await getServerToken();
      await deleteAnnouncement(product.id, accessToken);

      toast.success('Объявление успешно удалено');
      router.push('/account?tab=my-products');
    } catch (error) {
      console.error('Ошибка при удалении объявления:', error);
      toast.error('Не удалось удалить объявление');
    } finally {
      setIsDeleting(false);
    }
  };

  const renderActionButton = () => {
    if (isUserOwner) {
      return (
        <>
          {product?.canEdit && (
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
          )}
          <CustomButton
            type="button"
            theme="outline2"
            className={styles.btn}
            onClick={handleDeleteProduct}
            isDisabled={isDeleting}
          >
            {isDeleting ? 'Удаление...' : 'Удалить'}
          </CustomButton>
        </>
      );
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

  // Показываем чат всегда для не-владельцев при условии что есть userID
  const isChatShown = userID && !isUserOwner;

  // Отладочная информация
  useEffect(() => {
    console.log('[Announcement] Chat state:', {
      currentChatId,
      isChatShown,
      userID,
      isUserOwner,
      productId: product?.id,
      ownerId: product?.owner?.id,
    });
  }, [currentChatId, isChatShown, userID, isUserOwner, product]);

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

  console.log('[RENDER-DEBUG]', {
    hasProduct: !!product,
    productId: product?.id,
    productTitle: product?.title,
    isLoading,
    error,
    containerWidth: typeof window !== 'undefined' ? window.innerWidth : 'unknown',
  });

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
              <CustomParagraph as="b1" className={styles.descriptionText}>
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
                    <CustomParagraph as="b1" className={styles.categoryValue}>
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
            <div className={styles.footerActions}>
              <div className={styles.priceSection}>
                {product?.actualQuantity !== undefined && (
                  <div
                    className={classNames(styles.stockChip, {
                      [styles.stockChipEmpty]: product.actualQuantity === 0,
                    })}
                  >
                    {product.actualQuantity === 0
                      ? 'Нет в наличии'
                      : `В наличии ${product.actualQuantity} шт.`}
                  </div>
                )}
                <PayInfoLabel className={styles.footerPrice} sum={`${product?.price}`} />
              </div>
              {renderActionButton()}
              {renderChatButton()}
            </div>
          </div>
        </div>
        {isChatShown && (
          <div
            className={classNames(
              styles.chatContainer,
              { [styles.chatContainerMobileOpened]: isMobileProductChatOpened },
              { [styles.chatContainerMobileClosed]: !isMobileProductChatOpened },
              'announcement-chat-container',
            )}
          >
            {/* Передаем компонент чата даже без chatId - будет пустой чат */}
            <ChatMessages
              activeChatId={currentChatId || ''}
              productId={product?.id ? String(product.id) : undefined}
              targetUserId={product?.owner.id}
              targetUserName={product?.owner.name}
              targetUserAvatar={product?.owner.avatar}
              {...(isMobileProductChatOpened && {
                onBack: () => {
                  dispatch(setIsMobileProductChatOpened(false));
                },
              })}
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
