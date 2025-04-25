import { Suspense } from "react";

import { Catalog } from "@/app/catalog/component/Catalog";

export default function CatalogPage() {
  return (
      <Suspense fallback={<div>Загрузка...</div>}>
        <Catalog />
      </Suspense>
  );
}