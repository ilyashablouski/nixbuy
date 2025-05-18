"use client";

import classNames from "classnames";

import { userMenuData, userNotificationData } from "./constants";
import styles from "./UserMenu.module.scss";
import CustomChatForHeader from "@/components/CustomChatForHeader/CustomChatForHeader";
import { CustomDropdownForNotification } from "@/components/CustomDropdownForNotification";
import CustomDropdownForUserMenu from "@/components/CustomDropdownForUserMenu/CustomDropdownForUserMenu";
import { useAppSelector } from "@/store/hooks/hooks";
import { authedUser } from "@/store/slices/user/userSlice";

export const UserMenu = () => {
  const user = useAppSelector(authedUser);

  return (
    <div className={classNames(styles.wrapper)}>
      <CustomDropdownForUserMenu
        userAvatar={user?.avatar}
        userName={user?.name ?? ''}
        userMenuData={userMenuData}
      />
      <CustomDropdownForNotification
        userNotificationData={userNotificationData}
        hasImage
      />
      <CustomChatForHeader/>
    </div>
  );
};
