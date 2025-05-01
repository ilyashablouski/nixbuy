"use client"
// import Image from 'next/image';
import Image from 'next/image';
import { useEffect, useState } from 'react';

import styles from './Announcement.module.scss';
import { getAnnouncementInfo } from '@/api/announcement/announcement';
import { IAnnouncementInfo } from '@/app/create-announcement/types';
import { CustomButton } from '@/components/CustomButton';
import { CustomTitle } from '@/components/CustomTitle';
import { PayInfoLabel } from '@/components/PayInfoLabel';
import { Rating } from '@/components/Rating';
import { UserAvatar } from '@/components/UserAvatar';
import { useAppSelector } from '@/store/hooks/hooks';
import { authedUser } from '@/store/slices/user/userSlice';
import { getDayOfDate, getTransformedMonth, getYear } from '@/utils/dates';

interface IProps {
  params: Promise<{ id: string }>;
}

export default function Announcement({
  params,
}: IProps) {
  const [product, setProduct] = useState<IAnnouncementInfo | null>(null);
  const user = useAppSelector(authedUser);

  const images = product && product.image.split(",");
  const isUserOwner = user?.id === product?.owner.id;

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
      <div className={styles.content}>
        {!!images!.length && (
          <div className={styles.gallery}>
            <Image
              src={images![0]}
              alt="Карточка товара"
              height={200}
              width={676}
              className={styles.galleryMain}
            />
            <div className={styles.galleryOthers}>
              {images!.map((image, ind) => {
                if (ind === 0) {
                  return;
                }

                return (
                  <Image
                    key={`image-${ind}`}
                    src={image}
                    width={102}
                    height={54}
                    alt="Карточка товара"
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
    </main>
  )
}