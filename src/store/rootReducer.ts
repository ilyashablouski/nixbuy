import { announcementSlice } from './slices/announcement/announcementSlice';
import { authSlice } from './slices/auth/authSlice';
import { isUserAuthSlice } from './slices/auth/isUserAuthSlice';
import { recoveryPasswordSlice } from './slices/auth/recoveryPasswordSlice';
import { chatListSlice } from './slices/chat/chatListSlice';
import { chatSlice } from './slices/chat/chatSlice';
import { supportChatSlice } from './slices/chat/supportChatSlice';
import { newChatSlice } from './slices/chat/newChatSlice';
import { notificationsSlice } from './slices/notifications/notificationsSlice';
import { paymentsSlice } from './slices/payments/paymentsSlice';
import { twoFactorAuthSlice } from '@/store/slices/auth/twoFactorAuthSlice';
import { platformSlice } from '@/store/slices/platform/platform';
import { userSlice } from '@/store/slices/user/userSlice';

export const rootReducer = {
  [authSlice.name]: authSlice.reducer,
  [isUserAuthSlice.name]: isUserAuthSlice.reducer,
  [recoveryPasswordSlice.name]: recoveryPasswordSlice.reducer,
  [announcementSlice.name]: announcementSlice.reducer,
  [userSlice.name]: userSlice.reducer,
  [paymentsSlice.name]: paymentsSlice.reducer,
  [twoFactorAuthSlice.name]: twoFactorAuthSlice.reducer,
  [chatSlice.name]: chatSlice.reducer,
  [chatListSlice.name]: chatListSlice.reducer,
  [supportChatSlice.name]: supportChatSlice.reducer,
  [newChatSlice.name]: newChatSlice.reducer,
  [notificationsSlice.name]: notificationsSlice.reducer,
  [platformSlice.name]: platformSlice.reducer,
};
