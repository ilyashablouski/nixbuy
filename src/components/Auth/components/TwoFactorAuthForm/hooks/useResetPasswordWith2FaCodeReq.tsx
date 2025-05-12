import { AxiosError } from 'axios';
import { toast } from 'react-toastify';

import { getServerToken, updateUserProfileReq } from '@/api';
import { RESPONSE_MESSAGES } from '@/constants/RESPONSE_MESSAGES';
import { useAppSelector } from '@/store/hooks/hooks';
import { currentPasswordFormValues } from '@/store/slices/auth/twoFactorAuthSlice';
import { ErrorResponse } from '@/types/auth/auth';

const useResetPasswordWith2FaCodeReq = () => {
  const tempPasswords = useAppSelector(currentPasswordFormValues);

  return async (code: string) => {
    try {
      const formData = new FormData();
      formData.append('oldPassword', tempPasswords.oldPassword);
      formData.append('newPassword', tempPasswords.newPassword);
      formData.append('code', code);

      const {
        data: { accessToken },
      } = await getServerToken();

      await updateUserProfileReq(formData, accessToken);

      toast.success(RESPONSE_MESSAGES.changePasswordSuccess);
    } catch (error: unknown) {
      const axiosError = error as AxiosError<ErrorResponse>;
      toast.error(axiosError?.response?.data.message || RESPONSE_MESSAGES.unknownError);
      console.error(RESPONSE_MESSAGES.unknownError, error);
    }
  };
};

export default useResetPasswordWith2FaCodeReq;
