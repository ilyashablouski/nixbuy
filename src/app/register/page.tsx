'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect } from 'react';
import { toast } from 'react-toastify';

import styles from './register.module.scss';
import { AUTH_PATHS } from '@/components/Auth/constants/AUTH_PATHS';
import { CustomTitle } from '@/components/CustomTitle';
import { RESPONSE_MESSAGES } from '@/constants/RESPONSE_MESSAGES';
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import { setAuthPath, setIsAuthPortal } from '@/store/slices/auth/authSlice';
import { selectIsUserAuth } from '@/store/slices/auth/isUserAuthSlice';

const REFERRAL_CODE_KEY = 'referralCode';

export default function RegisterPage() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const searchParams = useSearchParams();
  const isAuth = useAppSelector(selectIsUserAuth);

  useEffect(() => {
    if (isAuth) {
      router.push('/');
      toast.error(RESPONSE_MESSAGES.alreadyRegistered);
    }

    // Open the registration form
    dispatch(setAuthPath(AUTH_PATHS.registration));
    dispatch(setIsAuthPortal(true));

    // Save referral code to localStorage if present in URL
    const refCode = searchParams.get('ref');
    if (refCode) {
      localStorage.setItem(REFERRAL_CODE_KEY, refCode);
    }

    router.push('/');
  }, [dispatch, router, searchParams]);

  return <CustomTitle className={styles.title}>Переход на страницу регистрации...</CustomTitle>;
}
