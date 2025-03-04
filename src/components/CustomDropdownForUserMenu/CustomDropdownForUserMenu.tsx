"use client";

import classNames from "classnames";
import { useRef, useState } from "react";

import styles from "./CustomDropdownForUserMenu.module.scss";
import { CustomButton } from "../CustomButton";
import { CustomCaption } from "../CustomCaption";
import { IUserMenuData } from "../Header/components/UserMenu/types";
import { UserAvatar } from "../UserAvatar";
import { useClickOutside } from "@/hooks/useClickOutside";

import DropdownIcon from "@/assets/icons/Dropdown.svg";
import SeparatorIcon from "@/assets/icons/Separator.svg";

interface DropdownProps {
  userName: string;
  userMenuData: IUserMenuData[];

  onSelect?: (id: string) => void;
}

export const CustomDropdownForUserMenu = ({
  userName,
  userMenuData,
  onSelect,
}: DropdownProps) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const dropdownMenuRef = useRef<HTMLDivElement>(null);

  useClickOutside([dropdownRef, dropdownMenuRef], () => setIsOpen(false));

  const handleChange = (item: IUserMenuData) => {
    if (onSelect) onSelect(item.id);

    setIsOpen(false);
  };

  return (
    <div
      ref={dropdownRef}
      className={classNames(styles.wrapperDropdown)}
      onClick={() => setIsOpen(!isOpen)}
    >
      <button className={classNames(styles.button)} type="button">
        <UserAvatar userName="Nix Com" radius={36} />
        <CustomCaption as="c1">{userName}</CustomCaption>
        <DropdownIcon
          className={classNames(styles.logo, { [styles.open]: isOpen })}
        />
      </button>
      {isOpen && (
        <div
          ref={dropdownMenuRef}
          className={classNames(styles.wrapperDropdownList)}
        >
          <div className={classNames(styles.dropdownList)}>
            {userMenuData.map((item, index) => (
              <>
                <CustomButton
                  theme="withoutStyles"
                  key={item.id}
                  className={classNames(styles.dropdownItem)}
                  onClick={() => handleChange(item)}
                >
                  {item.icon && <item.icon />}
                  <CustomCaption
                    className={classNames(styles.hoverItem)}
                    as="c1"
                  >
                    {item.text}
                  </CustomCaption>
                </CustomButton>
                {index === 3 && (
                  <SeparatorIcon className={classNames(styles.separatorIcon)} />
                )}
              </>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomDropdownForUserMenu;
