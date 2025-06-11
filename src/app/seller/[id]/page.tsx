import { notFound } from 'next/navigation';

import styles from './seller.module.scss';
import { getUserByIdReq } from '@/api';
import { CustomTitle } from '@/components/CustomTitle';
import SellerCard from '@/components/SellerCard';
import { WidthWrapper } from '@/components/WidthWrapper';

interface IProps {
  params: { id: string };
}

export default async function SellerPage({ params }: IProps) {
  const userId = Number(params.id);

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
            Профиль&nbsp;{user.name}
          </CustomTitle>

          <SellerCard owner={user} isChatButton />
        </WidthWrapper>
      </main>
    );
  } catch (error) {
    console.error('Failed to fetch seller:', error);
    notFound();
  }
}
