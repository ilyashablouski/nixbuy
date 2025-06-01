import { AxiosError } from 'axios';
import { useRouter } from 'next/navigation';
import { toast } from 'react-toastify';

import { logInUser, setServerToken } from '@/api';
import { RESPONSE_MESSAGES } from '@/constants/RESPONSE_MESSAGES';
import { useAppDispatch } from '@/store/hooks/hooks';
import { setIsUserAuth } from '@/store/slices/auth/isUserAuthSlice';
import { setUser } from '@/store/slices/user/userSlice';
import { ErrorResponse, ICredentials } from '@/types/auth/auth';

const useLoginWith2faReq = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();

  return async (code: string, credentials: ICredentials) => {
    try {
      const logInUserResp = await logInUser({
        login: credentials.login,
        password: credentials.password,
        captchaToken: credentials.captchaToken,
        code,
      });

      if (!logInUserResp.data.accessToken || !logInUserResp.data.refreshToken) {
        throw new Error(
          `Failed to log in user. Status: ${logInUserResp.status}. Access token or refresh token is missing`,
        );
      }

      const setTokenResp = await setServerToken({
        accessToken: logInUserResp.data.accessToken,
        refreshToken: logInUserResp.data.refreshToken,
      });

      if (setTokenResp.status !== 200) {
        throw new Error(`Failed to set server tokens. Status: ${setTokenResp.status}`);
      }
      dispatch(setUser(logInUserResp.data.user));
      dispatch(setIsUserAuth(true));
      router.push('/');
    } catch (error: unknown) {
      const axiosError = error as AxiosError<ErrorResponse>;
      toast.error(axiosError?.response?.data.message || RESPONSE_MESSAGES.unknownError);
      console.error(RESPONSE_MESSAGES.unknownError, error);
    }
  };
};

export default useLoginWith2faReq;
