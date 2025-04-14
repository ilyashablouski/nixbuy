import classNames from 'classnames';

import { CustomRadio } from "../CustomRadio"
import styles from './RadioLabel.module.scss'

interface IProps {
  checked: boolean;
  value: string;
  name: string;
  onChange: () => void;
  label: string;
  theme?: "green" | "yellow";
  className?: string;
  rightContent?: string;
}

export const RadioLabel = ({
  checked,
  value,
  name,
  onChange,
  className,
  rightContent,
  label,
  theme = "green"
}: IProps) => {
  return (
    <label className={classNames(
      styles.card,
      className,
      { [styles.cardSelectedGreen]: checked && theme === "green" },
      { [styles.cardSelectedYellow]: checked && theme === "yellow" }
    )}>
      <div className={styles.cardLeft}>
        <CustomRadio
          theme={theme}
          onChange={onChange}
          value={value}
          name={name}
          checked={checked}
        />
        {label}
      </div>
      {rightContent &&
        <div className={classNames(
          { [styles.cardRightGreen]: checked && theme === "green" },
          { [styles.cardRightYellow]: checked && theme === "yellow" })}
        >
          {rightContent}
        </div>
      }
    </label>
  )
}