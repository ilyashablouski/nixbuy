import classNames from "classnames";
import { ReactNode, useState } from "react";

import styles from './Tooltip.module.scss'

//TODO: доработать крайнюю позицию

interface IProps {
    children: ReactNode;
    content: string;
    direction?: "top" | "bottom" | "right" | "left";
}

export const Tooltip = ({
    children,
    content,
    direction = "top"
}: IProps) => {
    const [isActive, setIsActive] = useState(false);

    return (
        <div
            className={styles.tooltipWrap}
            onMouseEnter={() => setIsActive(true)}
            onMouseLeave={() => setIsActive(false)}
        >
            {children}
            {isActive && (
                <div className={classNames(
                    styles.tooltip,
                    styles[direction],
                )}>
                    {content}
                </div>
            )}
        </div>
    )
}