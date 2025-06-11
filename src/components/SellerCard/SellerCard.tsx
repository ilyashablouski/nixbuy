import { FC } from 'react';

import styles from './SellerCard.module.scss';
import { IOwner } from '@/app/create-announcement/types';
import { CustomLink } from '@/components/CustomLink';
import { Rating } from '@/components/Rating';
import { UserAvatar } from '@/components/UserAvatar';
import { getUserCreateDate } from '@/utils/dates';

interface ISellerCardProps {
  owner: IOwner;
}

const SellerCard: FC<ISellerCardProps> = ({ owner }) => {
  return (
    <div className={styles.seller}>
      <div className={styles.label}>Продавец</div>
      <div className={styles.sellerContainer}>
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
      </div>
    </div>
  );
};

export default SellerCard;
