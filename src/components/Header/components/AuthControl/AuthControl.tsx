'use client'

import styles from './AuthControl.module.scss'
import { CustomButton } from "@/components/CustomButton"
import useWindowWidth from '@/hooks/useWindowWidth'

export const AuthControl = () => {

    const windowWidth = useWindowWidth();

    return <div className={styles.root}>
        {windowWidth &&
            <CustomButton
                theme={windowWidth > 768 - 0.2 ? 'secondary' : 'outline'}
                className={styles.logInBtn}>
                Войти
            </CustomButton>}
    </div>
}