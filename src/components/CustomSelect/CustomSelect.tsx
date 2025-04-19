"use client"

import classNames from "classnames";
import { nanoid } from "nanoid";
import { ReactNode, useEffect, useRef, useState } from "react";

import styles from './CustomSelect.module.scss'

interface IProps<T> {
    options: T[],
    label: keyof T,
    id?: string,
    name?: string;
    placeholder?: string;
    isError?: boolean;
    errorText?: string;
    className?: string;
    isDisabled?: boolean;
    value: string,
    handleChange: (val: T[keyof T] | null) => void
}

export const CustomSelect = <T extends object>({
    options,
    label,
    value,
    handleChange,
    isError,
    placeholder,
    id = nanoid(),
    name,
    isDisabled,
    errorText,
}: IProps<T>) => {
    const [query, setQuery] = useState("");
    const [isOpen, setIsOpen] = useState(false);

    const inputRef = useRef(null);

    useEffect(() => {
        document.addEventListener("click", toggle);
        return () => document.removeEventListener("click", toggle);
    }, []);

    const selectOption = (option: T) => {
        setQuery(() => "");
        handleChange(option[label]);
        setIsOpen((isOpen) => !isOpen);
    };

    function toggle(e: any) {
        setIsOpen(e && e.target === inputRef.current);
    }

    const getDisplayValue = () => {
        if (query) return query;
        if (value) return value;

        return "";
    };

    const filter = (options: T[]) => {
        return options.filter(
            (option) => (option[label] as string).toLowerCase().indexOf(query.toLowerCase()) > -1
        );
    };

    return (
        <div className={styles.dropdown}>
            <div className={styles.control}>
                <div className={styles.selectedValue}>
                    <input
                        ref={inputRef}
                        type="text"
                        id={id}
                        name={name}
                        value={getDisplayValue()}
                        autoComplete="off"
                        onChange={(e) => {
                            setQuery(e.target.value);
                            handleChange(null);
                        }}
                        onClick={toggle}
                        placeholder={placeholder}
                        className={classNames(
                            styles.input,
                            { [styles.error]: isError },
                        )}
                        disabled={isDisabled}
                    />
                </div>
                <div className={classNames(
                    styles.arrow,
                    { [styles.open]: isOpen },
                )}></div>
            </div>

            <div className={classNames(
                styles.options,
                { [styles.open]: isOpen },
            )}>
                {filter(options).map((option, i) => {
                    return (
                        <div
                            onClick={() => selectOption(option)}
                            className={classNames(
                                styles.option,
                                { [styles.selected]: option[label] === value },
                            )}
                            key={`${option[label]}-${i}`}
                        >
                            {(option[label] as ReactNode)}
                        </div>
                    );
                })}
            </div>
            {errorText && <div className={styles.errorText}>{errorText}</div>}
        </div>
    );
};
