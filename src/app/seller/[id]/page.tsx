import { notFound } from 'next/navigation';

import { getUserByIdReq } from '@/api';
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
          <h1>Продавец: {user.name}</h1>
          <p>Email: {user.email}</p>
          <p>Рейтинг: {user.rating}</p>
          <p>На сайте с: {new Date(user.createdAt).toLocaleDateString()}</p>
        </WidthWrapper>
      </main>
    );
  } catch (error) {
    console.error('Failed to fetch seller:', error);
    notFound();
  }
}
