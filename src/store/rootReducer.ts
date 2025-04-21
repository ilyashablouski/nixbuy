import { announcementSlice } from "./slices/announcement/announcementSlice";
import { authSlice } from "./slices/auth/authSlice";
import { isUserAuthSlice } from "./slices/auth/isUserAuthSlice";
import { recoveryPasswordSlice } from "./slices/auth/recoveryPasswordSlice";
import { paymentsSlice } from "./slices/payments/paymentsSlice";
import { userSlice } from "@/store/slices/user/userSlice";

export const rootReducer = {
  [authSlice.name]: authSlice.reducer,
  [isUserAuthSlice.name]: isUserAuthSlice.reducer,
  [recoveryPasswordSlice.name]: recoveryPasswordSlice.reducer,
  [announcementSlice.name]: announcementSlice.reducer,
  [userSlice.name]: userSlice.reducer,
  [paymentsSlice.name]: paymentsSlice.reducer,
};
