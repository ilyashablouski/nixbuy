import classNames from 'classnames';

import styles from './PayInfoLabel.module.scss'

interface IProps {
  title?: string;
  sum?: string | number;
  className?: string;
  theme?: "green" | "yellow";
}

export const PayInfoLabel = ({ title, sum = "", className, theme = "green" }: IProps) => {
  return (
    <div className={classNames(styles.label, className)}>
      <p className={styles.labelTitle}>
        {title && <span>{title}:</span>} <span className={styles[theme]}>{sum} ₽</span>
      </p>
    </div>
  )
}