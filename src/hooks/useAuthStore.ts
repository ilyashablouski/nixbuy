import { useRouter } from 'next/navigation';

import { deleteServerToken } from '@/api';
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import { selectIsUserAuth, setIsUserAuth } from '@/store/slices/auth/isUserAuthSlice';
import { authedUser } from '@/store/slices/user/userSlice';

const useAuthStore = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const logoutHandler = async () => {
    try {
      await deleteServerToken();

      router.push('/');
      dispatch(setIsUserAuth(false));
    } catch (error) {
      console.error(error);
    }
  };

  const user = useAppSelector(authedUser);
  const isAuth = useAppSelector(selectIsUserAuth);

  return {
    isAuth,
    // isAuthInitialized: false,
    user,
    setLogout: logoutHandler,
  };
};

export default useAuthStore;
