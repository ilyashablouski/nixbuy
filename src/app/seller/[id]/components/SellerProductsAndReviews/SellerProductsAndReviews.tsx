'use client';

import { AxiosError } from 'axios';
import { useRouter, useSearchParams } from 'next/navigation';
import { FC, useEffect, useState } from 'react';
import { toast } from 'react-toastify';

import styles from './SellerProductsAndReviews.module.scss';
import { getReviewsAboutUserReq, getUserProductsReq } from '@/api';
import { getProductCardDate } from '@/app/products/utils';
import { CustomButton } from '@/components/CustomButton';
import { CustomParagraph } from '@/components/CustomParagraph';
import { ProductCard } from '@/components/ProductCard';
import { RESPONSE_MESSAGES } from '@/constants/RESPONSE_MESSAGES';
import { ErrorResponse } from '@/types/auth/auth';
import { IProduct } from '@/types/products/products';
import { IUserReviewDTO } from '@/types/user/user';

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
        setReviewsAboutUser(response.data);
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

  const hasNoProducts = sellersProducts.length === 0;
  const hasNoReviews = reviewsAboutUser.length === 0;

  // const tabsContentToDisplay = activeTab === 'products' ? sellersProducts : reviewsAboutUser;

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
        {!isLoading && hasNoProducts && <CustomParagraph>Нет товаров для отображения.</CustomParagraph>}
      </div>
    </>
  );
};

export default SellerProductsAndReviews;
