import { Suspense } from 'react';

import styles from './register.module.scss';
import { RegisterContent } from '@/app/register/components/RegisterContent';
import { CustomTitle } from '@/components/CustomTitle';

// Main page component with Suspense boundary
export default function RegisterPage() {
  return (
    <Suspense fallback={<CustomTitle className={styles.title}>Загрузка...</CustomTitle>}>
      <RegisterContent />
    </Suspense>
  );
}
