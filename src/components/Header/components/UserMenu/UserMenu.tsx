"use client";

import classNames from "classnames";

import { userMenuData } from "./constants";
import styles from "./UserMenu.module.scss";
import CustomChatForHeader from "@/components/CustomChatForHeader/CustomChatForHeader";
import { CustomDropdownForNotification } from "@/components/CustomDropdownForNotification";
import CustomDropdownForUserMenu from "@/components/CustomDropdownForUserMenu/CustomDropdownForUserMenu";
import { useNotificationsInit } from "@/hooks/useNotificationsInit";
import { useAppSelector } from "@/store/hooks/hooks";
import { authedUser } from "@/store/slices/user/userSlice";

export const UserMenu = () => {
  const user = useAppSelector(authedUser);
  const { readNotification, readAllNotifications } = useNotificationsInit();

  return (
    <div className={classNames(styles.wrapper)}>
      <CustomDropdownForUserMenu
        userAvatar={user?.avatar}
        userName={user?.name ?? ''}
        userMenuData={userMenuData}
      />
      <CustomDropdownForNotification onRead={readNotification} onReadAll={readAllNotifications} />
      <CustomChatForHeader />
    </div>
  );
};
