'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect } from 'react';

import styles from './register.module.scss';
import { AUTH_PATHS } from '@/components/Auth/constants/AUTH_PATHS';
import { CustomTitle } from '@/components/CustomTitle';
import { useAppDispatch } from '@/store/hooks/hooks';
import { setAuthPath, setIsAuthPortal } from '@/store/slices/auth/authSlice';

const REFERRAL_CODE_KEY = 'referralCode';

export default function RegisterPage() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    // Open the registration form
    dispatch(setAuthPath(AUTH_PATHS.registration));
    dispatch(setIsAuthPortal(true));

    // Save referral code to localStorage if present in URL
    const refCode = searchParams.get('ref');
    if (refCode) {
      localStorage.setItem(REFERRAL_CODE_KEY, refCode);
    }

    // Redirect to home page, the auth portal will be shown there
    router.push('/');
  }, [dispatch, router, searchParams]);

  return <CustomTitle className={styles.title}>Переход на страницу регистрации...</CustomTitle>;
}
