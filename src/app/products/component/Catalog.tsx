'use client';

import { AxiosError } from 'axios';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';

import styles from './catalog.module.scss';
import { getServerToken } from '@/api';
import { getProductsReq } from '@/api/products/products';
import { CustomParagraph } from '@/components/CustomParagraph';
import { ProductCard } from '@/components/ProductCard';
import { WidthWrapper } from '@/components/WidthWrapper';
import { RESPONSE_MESSAGES } from '@/constants/RESPONSE_MESSAGES';
import { ErrorResponse } from '@/types/auth/auth';
import { GetMyProductEnum, IProduct, productStatuses } from '@/types/products/products';
import { get2DigitNumericDate } from '@/utils/getFormattedDate';

//Todo: remove after ready a real data
// const testSellingProductItem = {
//   title: '☑️170 ГЕМОВ BRAWL STARS на твой аккаунт☑️',
//   imgUrl: img,
//   date: '14 марта 2025',
//   owner: 'ShadowFox',
//   price: 1000,
//   statusText: 'Купить',
// };
//
// const testProductItem = [
//   {
//     title: '360 гемов быстро 💎💎💎',
//     imgUrl: img,
//     date: '13 марта 2025',
//     owner: 'ShadowFox',
//     price: 1000,
//     statusText: 'Ожидает оплаты',
//   },
//   {
//     title: '☑️170 ГЕМОВ BRAWL STARS на твой аккаунт☑️',
//     imgUrl: img,
//     date: '14 марта 2025',
//     owner: 'ShadowFox',
//     price: 1000,
//     statusText: 'Купить',
//   },
//   {
//     title: '☑️170 ГЕМОВ BRAWL STARS на твой аккаунт☑️',
//     imgUrl: img,
//     date: '14 марта 2025',
//     owner: 'ShadowFox',
//     price: 2000,
//     statusText: 'Доставлен',
//   },
//   {
//     title: '360 гемов быстро 💎💎💎',
//     imgUrl: img,
//     date: '13 марта 2025',
//     owner: 'ShadowFox',
//     price: 2100,
//     statusText: 'Отменен',
//   },
//   {
//     title: '360 гемов быстро 💎💎💎',
//     imgUrl: img,
//     date: '13 марта 2025',
//     owner: 'ShadowFox',
//     price: 300,
//     statusText: 'Отменен',
//   },
//   {
//     title: '☑️170 ГЕМОВ BRAWL STARS на твой аккаунт☑️',
//     imgUrl: img,
//     date: '14 марта 2025',
//     owner: 'ShadowFox',
//     price: 2000,
//     statusText: 'Доставлен',
//   },
//   {
//     title: '360 гемов быстро 💎💎💎',
//     imgUrl: img,
//     date: '13 марта 2025',
//     owner: 'ShadowFox',
//     price: 2100,
//     statusText: 'Отменен',
//   },
// ];

export function Catalog() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState<'selling' | 'purchases'>(
    (searchParams.get('tab') as 'selling' | 'purchases') || 'selling',
  );

  //Todo: change any to IProduct type
  const [sellingProducts, setSellingProducts] = useState<IProduct[]>([]);
  const [purchasedProducts, setPurchasedProducts] = useState<IProduct[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const handleGoAnnouncement = (id: number) => {
    router.push(`/announcement/${id}`);
  };

  const fetchProducts = async (tab: 'selling' | 'purchases') => {
    try {
      const {
        data: { accessToken },
      } = await getServerToken();

      if (tab === 'selling') {
        const { data: response } = await getProductsReq(GetMyProductEnum.MySales, accessToken);
        setSellingProducts(response.data);
      } else if (tab === 'purchases') {
        const { data: response } = await getProductsReq(GetMyProductEnum.MyPurchases, accessToken);
        setPurchasedProducts(response.data);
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
    const currentTab = (searchParams.get('tab') as 'selling' | 'purchases') || 'selling';
    setActiveTab(currentTab);
    fetchProducts(currentTab);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleTabClick = (tab: 'selling' | 'purchases') => {
    setActiveTab(tab);
    router.push(`?tab=${tab}`);
    setIsLoading(true);
    fetchProducts(tab);
  };

  // const handleBuyClick = () => {
  //   dispatch(setTotalPrice(testSellingProductItem.price));
  //   dispatch(setIsPaymentPortal(true));
  // };

  const productsToDisplay = activeTab === 'selling' ? sellingProducts : purchasedProducts;

  return (
    <WidthWrapper className={styles.root}>
      <h2 className={styles.title}>Мои товары</h2>

      <div className={styles.tabs}>
        <button
          className={`${styles.tabs__item} ${activeTab === 'selling' ? styles.active : ''}`}
          onClick={() => handleTabClick('selling')}
          disabled={isLoading}
        >
          Продаю
        </button>
        <button
          className={`${styles.tabs__item} ${activeTab === 'purchases' ? styles.active : ''}`}
          onClick={() => handleTabClick('purchases')}
          disabled={isLoading}
        >
          Мои покупки
        </button>
      </div>

      {isLoading && (
        <div style={{ marginTop: '24px', textAlign: 'center' }}>
          <CustomParagraph>Загрузка...</CustomParagraph>
        </div>
      )}
      <div className={styles.wrapper}>
        {!isLoading &&
          productsToDisplay.length > 0 &&
          productsToDisplay.map((product) => (
            <ProductCard
              key={product.id}
              title={product.title}
              imgUrl={product.image}
              //Todo: change to Date from api
              date={get2DigitNumericDate('2025-05-03T15:42:26.469Z')}
              //Todo: change to name from api product.ownerName
              //@ts-expect-error prop owner should be from backend'.
              owner={'i_shablouski3' || 'N/A'}
              price={product.price}
              statusText={productStatuses[product.status]}
              onClickCard={() => handleGoAnnouncement(product.id)}
            />
          ))}

        {!isLoading && productsToDisplay.length === 0 && (
          <CustomParagraph>Нет товаров для отображения.</CustomParagraph>
        )}
      </div>
    </WidthWrapper>
  );
}
