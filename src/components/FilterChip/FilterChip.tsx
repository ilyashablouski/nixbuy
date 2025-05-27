import classNames from 'classnames';
import { MouseEventHandler } from 'react';

import styles from './FilterChip.module.scss'

import ChipIcon from '@/assets/icons/ChipIcon.svg';
import CloseIcon from '@/assets/icons/CloseIcon.svg';

interface IProps {
  title: string;
  onClickFilter?: MouseEventHandler<HTMLDivElement>;
  onOpenSettings?: () => void;
  onClose?: () => void;
  type?: "rounded" | "square";
  icon?: "settings" | "close";
  className?: string;
  isActive: boolean;
}

export const FilterChip = ({
  title,
  onClickFilter,
  onClose,
  isActive,
  className,
  icon,
  type = "rounded",
}: IProps) => {
  return (
    <div
      className={classNames(
        className,
        styles.chip, 
        { [styles.square]: type === "square" },
        { [styles.rounded]: type === "rounded" },
        { [styles.light]: isActive }
      )}
      onClick={onClickFilter}
    >
      <p className={styles.chipTitle}>{title}</p>
      {icon === "settings" && <ChipIcon className={styles.settingsIcon} />}
      {icon === "close" && <CloseIcon onClick={onClose} className={styles.closeIcon} />}
    </div>
  )
}