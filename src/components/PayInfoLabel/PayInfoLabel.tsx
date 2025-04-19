import classNames from 'classnames';

import styles from './PayInfoLabel.module.scss'

interface IProps {
  title: string;
  sum?: string;
  className?: string;
  theme?: "green" | "yellow";
}

export const PayInfoLabel = ({ title, sum = "", className, theme = "green" }: IProps) => {
  return (
    <div className={styles.label}>
      <p className={classNames(styles.labelTitle, className)}>{title}: <span className={styles[theme]}>{sum} руб.</span></p>
    </div>
  )
}