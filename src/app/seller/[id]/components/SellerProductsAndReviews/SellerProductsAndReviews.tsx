'use client';

import { AxiosError } from 'axios';
import { useRouter, useSearchParams } from 'next/navigation';
import { FC, useEffect, useState } from 'react';
import { toast } from 'react-toastify';

import styles from './SellerProductsAndReviews.module.scss';
import { getReviewsAboutUserReq, getUserProductsReq } from '@/api';
import { getProductCardDate } from '@/app/products/utils';
import Comment from '@/components/Comment';
import { CustomButton } from '@/components/CustomButton';
import { CustomParagraph } from '@/components/CustomParagraph';
import { ProductCard } from '@/components/ProductCard';
import { RESPONSE_MESSAGES } from '@/constants/RESPONSE_MESSAGES';
import { ErrorResponse } from '@/types/auth/auth';
import { IProduct } from '@/types/products/products';
import { IUserReviewDTO } from '@/types/user/user';
import { mapReviewsData } from '@/utils/mapReviewsData';

interface IProps {
  sellerId: number;
}

const SellerProductsAndReviews: FC<IProps> = ({ sellerId }) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState<'products' | 'reviews'>(
    (searchParams.get('tab') as 'products' | 'reviews') || 'products',
  );
  const [sellersProducts, setSellersProducts] = useState<IProduct[]>([]);
  const [reviewsAboutUser, setReviewsAboutUser] = useState<IUserReviewDTO[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const handleGoAnnouncement = (id: number) => {
    router.push(`/announcement/${id}`);
  };

  const fetchProductsOrReviews = async (tab: 'products' | 'reviews') => {
    try {
      if (tab === 'products') {
        const { data: response } = await getUserProductsReq(sellerId);
        setSellersProducts(response.data);
      } else if (tab === 'reviews') {
        const { data: response } = await getReviewsAboutUserReq(sellerId);
        setReviewsAboutUser([
          {
            id: 8,
            productId: 20,
            starsCount: 5,
            text: 'Отличный продавеу и товар',
            userId: 125,
            createdAt: '2025-06-04T22:49:40.103Z',
            updatedAt: '2025-06-04T22:49:40.103Z',
            product: {
              title: 'Аккаунт в бравл',
              id: 20,
              ownerId: 28,
            },
            user: {
              name: 'seeint',
              id: 125,
              avatar:
                'https://storage.yandexcloud.net/dev-public-asset-bucket/a33007ff-4145-45ee-87f8-500af2283402',
              online: false,
              nameShort: 'S',
            },
          },
          {
            id: 9,
            productId: 20,
            starsCount: 5,
            text: 'Отличный продавеу и товар',
            userId: 125,
            createdAt: '2025-06-04T22:49:40.103Z',
            updatedAt: '2025-06-04T22:49:40.103Z',
            product: {
              title: 'Аккаунт в бравл',
              id: 20,
              ownerId: 28,
            },
            user: {
              name: 'seeint',
              id: 125,
              avatar:
                'https://storage.yandexcloud.net/dev-public-asset-bucket/a33007ff-4145-45ee-87f8-500af2283402',
              online: false,
              nameShort: 'S',
            },
          },
        ]);
      }
    } catch (error: unknown) {
      const axiosError = error as AxiosError<ErrorResponse>;
      toast.error(axiosError?.response?.data.message || RESPONSE_MESSAGES.unknownError);
      console.error(RESPONSE_MESSAGES.unknownError, error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const currentTab = (searchParams.get('tab') as 'products' | 'reviews') || 'products';
    setActiveTab(currentTab);
    fetchProductsOrReviews(currentTab);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleTabClick = (tab: 'products' | 'reviews') => {
    setActiveTab(tab);
    router.push(`?tab=${tab}`);
    setIsLoading(true);
    fetchProductsOrReviews(tab);
  };

  const hasNoProducts = activeTab === 'products' && sellersProducts.length === 0;
  const hasNoReviews = activeTab === 'reviews' && reviewsAboutUser.length === 0;

  return (
    <>
      <div className={styles.tabs}>
        <button
          className={`${styles.tabs__item} ${activeTab === 'products' ? styles.active : ''}`}
          onClick={() => handleTabClick('products')}
          disabled={isLoading}
        >
          Товары
        </button>
        <button
          className={`${styles.tabs__item} ${activeTab === 'reviews' ? styles.active : ''}`}
          onClick={() => handleTabClick('reviews')}
          disabled={isLoading}
        >
          Отзывы
        </button>
      </div>

      {isLoading && (
        <div style={{ marginTop: '24px', textAlign: 'center' }}>
          <CustomParagraph>Загрузка...</CustomParagraph>
        </div>
      )}

      <div className={styles.wrapper}>
        {!isLoading &&
          activeTab === 'products' &&
          sellersProducts.length > 0 &&
          sellersProducts.map((product: IProduct) => (
            <ProductCard
              key={product.id}
              title={product.title}
              imgUrl={product.image}
              date={getProductCardDate(product)}
              owner={product.owner.name || 'No name'}
              price={product.price}
              rating={product.owner.rating}
              reviewsCount={product.owner.reviewsCount}
              onClickCard={() => handleGoAnnouncement(product.id)}
              buyButton={
                <CustomButton theme="tertiary" className={styles.cardBtn}>
                  Купить
                </CustomButton>
              }
            />
          ))}

        {!isLoading && activeTab === 'reviews' && reviewsAboutUser.length > 0 && (
          <div className={styles.reviews}>
            {mapReviewsData(reviewsAboutUser).map((reviewComment, index, arr) => (
              <Comment {...reviewComment} key={reviewComment.id} isBorder={arr.length !== index + 1} />
            ))}
          </div>
        )}

        {!isLoading && hasNoProducts && <CustomParagraph>Нет товаров для отображения.</CustomParagraph>}
        {!isLoading && hasNoReviews && <CustomParagraph>Отзывов пока нет</CustomParagraph>}
      </div>
    </>
  );
};

export default SellerProductsAndReviews;
