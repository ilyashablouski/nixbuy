import React from 'react';

import styles from './NotSelectedСhat.module.scss';

const NotSelectedChat = () => {
    return (
        <div className={styles.wrapper}>
            <p className={styles.text}>Выберите диалог, чтобы начать общение</p>
        </div>
    );
};

export default NotSelectedChat;
