import styles from './CustomTitle.mdoule.scss';
import { ElementType, FC, ReactNode } from "react"

interface IProps {
    children: ReactNode;
    className?: string;
    as?: 'h1' | 'h2' | 'h3' | 'h4';
}

export const CustomTitle: FC<IProps> = ({ children, className, as = 'h1' }) => {
    const Component: ElementType = as;

    return <Component>{children}</Component>
}