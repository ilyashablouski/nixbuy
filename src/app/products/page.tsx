import { Suspense } from 'react';

import { Catalog } from '@/app/products/component/Catalog';

export default function CatalogPage() {
  return (
    <Suspense fallback={<div>Загрузка...</div>}>
      <Catalog />
    </Suspense>
  );
}
