import classNames from 'classnames';

import { CustomRadio } from "../CustomRadio"
import styles from './RadioLabel.module.scss'

interface IProps {
    checked: boolean;
    value: string;
    name: string;
    onChange: () => void;
    label: string;
}

export const RadioLabel = ({ checked, value, name, onChange, label }: IProps) => {
    return (
        <label className={classNames(styles.card, { [styles.cardSelected]: checked })}>
            <CustomRadio onChange={onChange} value={value} name={name} checked={checked} />
            {label}
        </label>
    )
}