import styles from './CustomRadio.module.scss'

interface IProps {
        checked: boolean;
        value: string;
        name: string;
        onChange: () => void;
}

export const CustomRadio = ({ onChange, value, name, checked }: IProps) => {
    return (
        <input className={styles.input} type="radio" onChange={onChange} value={value} name={name} checked={checked} />
    )
}