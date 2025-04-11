import classNames from 'classnames';

import { CustomRadio } from "../CustomRadio"
import styles from './RadioLabel.module.scss'

interface IProps {
  checked: boolean;
  value: string;
  name: string;
  onChange: () => void;
  label: string;
  className?: string;
  rightContent?: string;
}

export const RadioLabel = ({ checked, value, name, onChange, className, rightContent, label }: IProps) => {
  return (
    <label className={classNames(styles.card, className, { [styles.cardSelected]: checked })}>
      <div className={styles.cardLeft}>
        <CustomRadio onChange={onChange} value={value} name={name} checked={checked} />
        {label}
      </div>
      {rightContent && <div className={styles.cardRight}>{rightContent}</div>}
    </label>
  )
}