import React from 'react';

import styles from './SearchInput.module.scss';
import { SearchIcon } from '../../icons';

import type { SearchInputProps } from '../../types';

const SearchInput: React.FC<SearchInputProps> = ({
    value,
    placeholder,
    onChange,
}) => {
    return (
        <div className={styles.inputWrapper}>
            <div className={styles.icon}>
                <SearchIcon />
            </div>
            <input
                className={styles.input}
                value={value}
                placeholder={placeholder}
                onChange={onChange}
            />
        </div>
    );
};

export default SearchInput;
