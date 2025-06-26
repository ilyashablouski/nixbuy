'use client';
import { FC } from 'react';

import styles from './SellerCard.module.scss';
import { CustomButton } from '@/components/CustomButton';
import { CustomLink } from '@/components/CustomLink';
import { Rating } from '@/components/Rating';
import { UserAvatar } from '@/components/UserAvatar';
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import { setIsAuthPortal } from '@/store/slices/auth/authSlice';
import { selectIsUserAuth } from '@/store/slices/auth/isUserAuthSlice';
import { IUserRespData } from '@/types/auth/auth';
import { IOwner } from '@/types/products/products';
import { getUserCreateDate } from '@/utils/dates';

interface ISellerCardProps {
  owner: IOwner | IUserRespData;
  isChatButton?: boolean;
}

const SellerCard: FC<ISellerCardProps> = ({ owner, isChatButton }) => {
  const dispatch = useAppDispatch();
  const isAuth = useAppSelector(selectIsUserAuth);

  const handleChatBtn = () => {
    if (!isAuth) {
      dispatch(setIsAuthPortal(true));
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
