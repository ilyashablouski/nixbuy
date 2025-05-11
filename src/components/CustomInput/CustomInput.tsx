import classNames from 'classnames';
import { nanoid } from 'nanoid';
import { ChangeEvent, FC, HTMLAttributes, useState } from 'react';

import styles from './CustomInput.module.scss';
import { CustomParagraph } from '../CustomParagraph';

import SearchIcon from '@/assets/icons/SearchIcon.svg';
import ShowPasswordIcon from '@/assets/icons/ShowPasswordIcon.svg';

interface IProps {
  value: string;
  name?: string;
  placeholder?: string;
  theme?: 'search' | 'valueMoney';
  nameMoney?: string;
  isError?: boolean;
  errorText?: string;
  className?: string;
  autoComplete?: string;
  min?: number;
  max?: string;
  id?: string;
  type?: 'text' | 'number' | 'password' | 'email' | 'tel';
  maxLength?: number;
  inputMode?: HTMLAttributes<HTMLInputElement>['inputMode'];
  isDisabled?: boolean;
  pattern?: string;
  maxlength?: number;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
}

export const CustomInput: FC<IProps> = ({
  value,
  name,
  placeholder,
  theme,
  nameMoney,
  isError,
  autoComplete,
  className,
  min,
  max,
  type = 'text',
  id = nanoid(),
  isDisabled,
  errorText,
  inputMode,
  onChange,
  pattern,
  maxLength,
}) => {
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const inputType = type === 'password' ? (showPassword ? 'text' : 'password') : type;

  return (
    <div className={classNames(styles.root, className)}>
      {theme === 'search' && <SearchIcon className={styles.searchIcon} />}
      <input
        id={id}
        name={name}
        type={inputType}
        maxLength={maxLength}
        inputMode={inputMode}
        min={min}
        max={max}
        pattern={pattern}
        placeholder={placeholder}
        className={classNames(styles.input, { [styles.error]: isError }, { [styles[theme ?? '']]: theme })}
        autoComplete={autoComplete}
        value={value}
        onChange={(e) => {
          onChange(e);
        }}
        disabled={isDisabled}
      />
      {theme === 'valueMoney' && nameMoney && (
        <CustomParagraph
          as="b2"
          className={classNames(styles.nameMoney, {
            [styles.nameMoneyError]: isError,
          })}
        >
          {nameMoney}
        </CustomParagraph>
      )}
      {type === 'password' && (
        <ShowPasswordIcon
          className={styles.showPasswordIcon}
          onClick={() => {
            setShowPassword(!showPassword);
          }}
        />
      )}
      {errorText && <div className={styles.errorText}>{errorText}</div>}
    </div>
  );
};
