import { RESPONSE_MESSAGES } from '@/constants/RESPONSE_MESSAGES';

export const getMappedError = (error?: string) => {
  switch (error) {
    case 'Invalid verification code':
      return RESPONSE_MESSAGES.invalidRecoveryCode;
    case 'Invalid 2FA code':
      return RESPONSE_MESSAGES.invalid2FACode;
    case 'Invalid password':
      return RESPONSE_MESSAGES.invalidEmailOrPassword;
    default:
      return error || RESPONSE_MESSAGES.unknownError;
  }
};
