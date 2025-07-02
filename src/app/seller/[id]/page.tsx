import { notFound } from 'next/navigation';

import styles from './seller.module.scss';
import { getUserByIdReq } from '@/api';
import SellerProductsAndReviews from '@/app/seller/[id]/components/SellerProductsAndReviews/SellerProductsAndReviews';
import { CustomTitle } from '@/components/CustomTitle';
import SellerCard from '@/components/SellerCard';
import { WidthWrapper } from '@/components/WidthWrapper';

interface IProps {
  params: Promise<{ id: string }>;
}

export default async function SellerPage({ params }: IProps) {
  const { id } = await params;

  const userId = Number(id);

  if (isNaN(userId)) {
    notFound();
  }

  try {
    const {
      data: { data: user },
    } = await getUserByIdReq(userId);

    return (
      <main>
        <WidthWrapper>
          <CustomTitle as="h1" className={styles.headerTitle}>
            Профиль {user.name}
          </CustomTitle>
          <div className={styles.sellerWrapper}>
            <SellerCard owner={user} sellerId={userId} isChatButton />
          </div>

          <SellerProductsAndReviews sellerId={userId} />
        </WidthWrapper>
      </main>
    );
  } catch (error) {
    console.error('Failed to fetch seller:', error);
    notFound();
  }
}
