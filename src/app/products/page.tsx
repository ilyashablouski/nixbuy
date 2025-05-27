import { Suspense } from 'react';

import { Products } from '@/app/products/component/Products';

export default function CatalogPage() {
  return (
    <Suspense fallback={<div>Загрузка...</div>}>
      <Products />
    </Suspense>
  );
}
