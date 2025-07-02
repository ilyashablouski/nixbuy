'use client';
import { useRouter } from 'next/navigation';
import { FC } from 'react';

import styles from './SellerCard.module.scss';
import { CustomButton } from '@/components/CustomButton';
import { CustomLink } from '@/components/CustomLink';
import { Rating } from '@/components/Rating';
import { UserAvatar } from '@/components/UserAvatar';
import { useHandleCreateChat } from '@/hooks/chat';
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import { setIsAuthPortal } from '@/store/slices/auth/authSlice';
import { selectIsUserAuth } from '@/store/slices/auth/isUserAuthSlice';
import { selectChats } from '@/store/slices/chat/chatListSlice';
import { authedUser } from '@/store/slices/user/userSlice';
import { IUserRespData } from '@/types/auth/auth';
import { IOwner } from '@/types/products/products';
import { getUserCreateDate } from '@/utils/dates';

interface ISellerCardProps {
  owner: IOwner | IUserRespData;
  isChatButton?: boolean;
  sellerId?: number;
}

const SellerCard: FC<ISellerCardProps> = ({ owner, isChatButton, sellerId }) => {
  const dispatch = useAppDispatch();
  const router = useRouter();

  const isAuth = useAppSelector(selectIsUserAuth);
  const user = useAppSelector(authedUser);
  
  const chats = useAppSelector(selectChats);

  const handleCreateChat = useHandleCreateChat(String(user?.id), null);

  const handleChatBtn = () => {
    if (!isAuth) {
      dispatch(setIsAuthPortal(true));
    }

    const searchedChat = chats.find((chat) => chat.chatType === 'conversation_chat' && chat.customerId === sellerId!);

    if (searchedChat) {
      router.push(`/chat/${searchedChat.id}`)
    } else {
      // вероятно, такой чат не создаётся на бэке
      handleCreateChat(owner, null, undefined, 'conversation_chat')
        .then((chatId) => {
          router.push(`/chat/${chatId}`);
        })
    }
  };

  return (
    <div className={styles.sellerContainer} style={isChatButton ? { flexWrap: 'wrap' } : {}}>
      <UserAvatar userImg={owner.avatar} userName={owner.name} radius={68} />
      <div>
        <p className={styles.sellerName}>
          <CustomLink href={`/seller/${owner.id}`} className={styles.sellerNameLink}>
            {owner.name}
          </CustomLink>
        </p>
        <div className={styles.sellerInfo}>
          <div className={styles.sellerInfoItem}>
            <Rating rating={owner.rating} />
          </div>
          <div className={styles.sellerInfoItem}>на Nixbuy с {getUserCreateDate(owner.createdAt!)}</div>
        </div>
      </div>

      {isChatButton && (
        <div className={styles.chatButtonContainer}>
          <CustomButton
            type="button"
            theme="outline2"
            className={styles.chatButton}
            onClick={handleChatBtn}
          >
            Написать
          </CustomButton>
        </div>
      )}
    </div>
  );
};

export default SellerCard;
