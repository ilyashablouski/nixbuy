import { RESPONSE_MESSAGES } from '@/constants/RESPONSE_MESSAGES';

export const getMappedError = (error?: string) => {
  switch (error) {
    case 'Invalid verification code':
      return RESPONSE_MESSAGES.invalidRecoveryCode;
    case 'Invalid 2FA code':
      return RESPONSE_MESSAGES.invalid2FACode;
    default:
      return RESPONSE_MESSAGES.unknownError;
  }
};
