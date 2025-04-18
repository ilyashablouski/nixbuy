import classNames from 'classnames';
import { MouseEventHandler } from 'react';

import styles from './FilterChip.module.scss'

import ChipIcon from '@/assets/icons/ChipIcon.svg';

interface IProps {
  title: string;
  hasIcon?: boolean;
  onClickFilter: MouseEventHandler<HTMLDivElement>;
  isActive: boolean;
}

export const FilterChip = ({
  title,
  onClickFilter,
  isActive,
  hasIcon = true
}: IProps) => {
  return (
    <div
      className={classNames(styles.chip, {[styles.light]: isActive})}
      onClick={onClickFilter}
    >
      <p className={styles.chipTitle}>{title}</p>
      {hasIcon && <ChipIcon className={styles.chipIcon} />}
    </div>
  )
}