import classNames from 'classnames';
import { MouseEventHandler } from 'react';

import styles from './FilterChip.module.scss'

import ChipIcon from '@/assets/icons/ChipIcon.svg';

interface IProps {
  title: string;
  hasIcon?: boolean;
  onClickFilter: MouseEventHandler<HTMLDivElement>;
  onOpenSettings?: () => void;
  type?: "rounded" | "square";
  className?: string;
  isActive: boolean;
}

export const FilterChip = ({
  title,
  onClickFilter,
  onOpenSettings,
  isActive,
  className,
  type = "rounded",
  hasIcon = false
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
      {hasIcon && <ChipIcon onClick={onOpenSettings} className={styles.chipIcon} />}
    </div>
  )
}