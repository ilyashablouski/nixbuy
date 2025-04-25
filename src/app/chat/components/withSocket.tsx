import { SubscribeEventEnum, EmitEventEnum } from '@/app/api/chat/enums';
import { socket } from '@/app/api/chat/socket';

export const WithSocket = () => {
    socket.on('connect', () => {
        console.log('🔌 Connected:', socket.id);

        // Пример: присоединиться к комнатам
        socket.emit(EmitEventEnum.JoinedRooms, { userId: '123' });

        // Пример: отправить сообщение
        socket.emit(EmitEventEnum.NewMessage, {
            chatId: 'abc123',
            text: 'Привет!',
        });
    });

    // Получение новых сообщений
    socket.on(SubscribeEventEnum.CreateMessage, (data) => {
        console.log('📩 Новое сообщение:', data);
    });

    return <></>;
};
