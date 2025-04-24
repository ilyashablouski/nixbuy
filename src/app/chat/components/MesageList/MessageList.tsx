import styles from './MesageList.module.scss';

import type { MessagesListProps } from '../../types';

const MessagesList = ({ messages }: MessagesListProps) => {
    return (
        <div className={styles.messages}>
            {messages.map((msg) => (
                <div key={msg.id} className={styles.message}>
                    <div>{msg.text}</div>
                    <span className={styles.time}>{msg.time}</span>
                </div>
            ))}
        </div>
    );
};

export default MessagesList;