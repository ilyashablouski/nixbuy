'use client';

import { useEffect } from 'react';
import { toast } from 'react-toastify';

import { API_PATHS } from '@/api/API_PATHS';
import { RESPONSE_MESSAGES } from '@/constants/RESPONSE_MESSAGES';
import { useAppDispatch } from '@/store/hooks/hooks';
import { setIsUserAuth, setIsAuthInitialized } from '@/store/slices/auth/isUserAuthSlice';
import { setUser } from '@/store/slices/user/userSlice';

export const useAuthCheck = () => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(API_PATHS.auth.nextJSAuthCheck);
        const data = await res.json();
        if (data.isAuth) {
          dispatch(setIsUserAuth(data.isAuth));
          dispatch(setUser(data.user.data));
        } else {
          dispatch(setIsUserAuth(false));
        }
      } catch (error) {
        toast.error(RESPONSE_MESSAGES.failedAuth);
        console.error('Ошибка проверки авторизации', error);
        dispatch(setIsUserAuth(false));
      } finally {
        dispatch(setIsAuthInitialized(true));
      }
    })();
  }, [dispatch]);
};