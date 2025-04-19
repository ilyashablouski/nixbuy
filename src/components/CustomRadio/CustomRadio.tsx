import classNames from 'classnames';

import styles from './CustomRadio.module.scss'

interface IProps {
  checked: boolean;
  value: string;
  name: string;
  onChange: () => void;
  theme?: "green" | "yellow";
}

export const CustomRadio = ({ onChange, value, name, checked, theme = "green" }: IProps) => {
  return (
    <input
      className={classNames(styles.input, { [styles.inputYellow]: theme === "yellow" } )}
      type="radio"
      onChange={onChange}
      value={value}
      name={name}
      checked={checked}
    />
  )
}