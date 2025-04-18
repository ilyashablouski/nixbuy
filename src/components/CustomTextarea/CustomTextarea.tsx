import classNames from "classnames";
import { nanoid } from "nanoid";
import { ChangeEvent, FC } from "react";

import styles from "./CustomTextarea.module.scss";

interface IProps {
  value: string;
  name?: string;
  placeholder?: string;
  isError?: boolean;
  errorText?: string;
  className?: string;
  id?: string;
  isDisabled?: boolean;
  onChange: (e: ChangeEvent<HTMLTextAreaElement>) => void;
}

export const CustomTextarea: FC<IProps> = ({
  value,
  name,
  placeholder,
  isError,
  className,
  id = nanoid(),
  isDisabled,
  errorText,
  onChange,
}) => {
  return (
    <div className={classNames(styles.root, className)}>
      <textarea
        id={id}
        name={name}
        placeholder={placeholder}
        className={classNames(
          styles.textarea,
          { [styles.error]: isError },
        )}
        value={value}
        onChange={(e) => {
          onChange(e);
        }}
        disabled={isDisabled}
      />
      {errorText && <div className={styles.errorText}>{errorText}</div>}
    </div>
  );
};
