'use client';

import { AxiosError } from 'axios';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';

import styles from './catalog.module.scss';
import { getServerToken } from '@/api';
import { getProductsReq } from '@/api/products/products';
import CircularSpinner from '@/components/CircularSpinner';
import { CustomParagraph } from '@/components/CustomParagraph';
import { WidthWrapper } from '@/components/WidthWrapper';
import { RESPONSE_MESSAGES } from '@/constants/RESPONSE_MESSAGES';
import { ErrorResponse } from '@/types/auth/auth';
import { ProductsEnums } from '@/types/products/products';

// import { IProduct } from '@/types/product';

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
  const [sellingProducts, setSellingProducts] = useState<any[]>([]);
  const [purchasedProducts, setPurchasedProducts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProducts = async (tab: 'selling' | 'purchases') => {
    const {
      data: { accessToken },
    } = await getServerToken();

    if (!accessToken) {
      setError('Access token is missing.');
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      if (tab === 'selling') {
        const response = await getProductsReq(ProductsEnums.MY_PRODUCTS, accessToken);
        setSellingProducts(response.data);
      } else if (tab === 'purchases') {
        const response = await getProductsReq(ProductsEnums.MY_PURCHASE, accessToken);
        setPurchasedProducts(response.data);
      }
    } catch (error: unknown) {
      const axiosError = error as AxiosError<ErrorResponse>;
      toast.error(axiosError?.response?.data.message || RESPONSE_MESSAGES.unknownError);
      console.error(RESPONSE_MESSAGES.unknownError, error);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    const currentTab = (searchParams.get('tab') as 'selling' | 'purchases') || 'selling';
    setActiveTab(currentTab);
    fetchProducts(currentTab);
  }, [searchParams]);

  const handleTabClick = (tab: 'selling' | 'purchases') => {
    setActiveTab(tab);
    router.push(`?tab=${tab}`);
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
          <CircularSpinner width={100} height={100} />
        </div>
      )}
      {error && <p style={{ color: 'red' }}>{error}</p>}

      <div className={styles.wrapper}>
        {!isLoading && !error && productsToDisplay.length === 0 && (
          <CustomParagraph as="b3">Нет товаров для отображения.</CustomParagraph>
        )}
        {/*{!isLoading &&*/}
        {/*  !error &&*/}
        {/*  productsToDisplay.map((item) => (*/}
        {/*    <ProductCard*/}
        {/*      key={item.id}*/}
        {/*      title={item.title}*/}
        {/*      imgUrl={item.images?.[0]?.imageUrl || img}*/}
        {/*      date={new Date(item.createdAt).toLocaleDateString()}*/}
        {/*      owner={item.user?.username || 'N/A'}*/}
        {/*      price={item.price}*/}
        {/*      statusText={'Статус'}*/}
        {/*    />*/}
        {/*  ))}*/}
      </div>
    </WidthWrapper>
  );
}
