import { RESPONSE_MESSAGES } from '@/constants/RESPONSE_MESSAGES';

export const getInvalidCodeError = (error?: string) => {
  switch (error) {
    case 'Invalid verification code':
      return RESPONSE_MESSAGES.invalidRecoveryCode;
    default:
      return RESPONSE_MESSAGES.unknownError;
  }
};
