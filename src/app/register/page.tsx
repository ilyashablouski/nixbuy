'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useLayoutEffect, useRef } from 'react';
import { toast } from 'react-toastify';

import styles from './register.module.scss';
import { AUTH_PATHS } from '@/components/Auth/constants/AUTH_PATHS';
import { CustomTitle } from '@/components/CustomTitle';
import { RESPONSE_MESSAGES } from '@/constants/RESPONSE_MESSAGES';
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import { setAuthPath, setIsAuthPortal } from '@/store/slices/auth/authSlice';
import { selectIsUserAuth } from '@/store/slices/auth/isUserAuthSlice';

const REFERRAL_CODE_KEY = 'referralCode';
const AUTH_STABILIZATION_DELAY = 1000;

export default function RegisterPage() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const searchParams = useSearchParams();
  const isAuth = useAppSelector(selectIsUserAuth);
  const isAuthRef = useRef(isAuth);

  useEffect(() => {
    isAuthRef.current = isAuth;
  }, [isAuth]);

  // Use useLayoutEffect to run code when component mounts
  useLayoutEffect(() => {
    // Use setTimeout to wait for authentication state to load
    const timer = setTimeout(() => {
      // Use the current value from ref
      const currentIsAuth = isAuthRef.current;

      if (currentIsAuth) {
        router.push('/');
        toast.error(RESPONSE_MESSAGES.alreadyRegistered);
        return;
      }

      dispatch(setAuthPath(AUTH_PATHS.registration));
      dispatch(setIsAuthPortal(true));

      const refCode = searchParams.get('ref');
      if (refCode) {
        localStorage.setItem(REFERRAL_CODE_KEY, refCode);
      }

      router.push('/');
    }, AUTH_STABILIZATION_DELAY);

    return () => clearTimeout(timer);
  }, []);

  return <CustomTitle className={styles.title}>Переход на страницу регистрации...</CustomTitle>;
}
