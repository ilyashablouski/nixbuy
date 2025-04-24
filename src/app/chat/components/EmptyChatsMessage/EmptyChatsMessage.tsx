import styles from './EmptyChatsMessage.module.scss';

const EmptyChatsMessage = () => (
    <div className={styles.empty}>
        Здесь будут отображаться ваши чаты с продавцами. Чтобы начать чат
        <br />– перейдите на страницу объявления и начните диалог с продавцом.
    </div>
);

export default EmptyChatsMessage;
