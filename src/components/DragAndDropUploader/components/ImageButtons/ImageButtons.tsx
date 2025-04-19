import styles from './ImageButtons.module.scss'
import { Tooltip } from '@/components/Tooltip';

import CloseIcon from "@/assets/icons/CloseIcon.svg";
import PinIcon from "@/assets/icons/PinIcon.svg";

interface IProps {
    onDelete: () => void
}

export const ImageButtons = ({ onDelete }: IProps) => {
    return (
        <div className={styles.imageButtons}>
            <Tooltip content='Сделать главной'>
                <div className={styles.imageButton}>
                    <PinIcon />
                </div>
            </Tooltip>
            <Tooltip content='Удалить'>
                <div
                    className={styles.imageButton}
                    onClick={onDelete}
                >
                    <CloseIcon className={styles.closeIcon} />
                </div>
            </Tooltip>
        </div>
    )
}