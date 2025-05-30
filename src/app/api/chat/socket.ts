import { io, Socket } from 'socket.io-client';

import { SubscribeEventEnum } from './events';
import { getServerToken, refreshAccessToken } from '@/api/token/token';

let socket: Socket | null = null;

export const initializeSocket = async () => {
  try {
    const tokenResponse = await getServerToken();
    let token = tokenResponse?.data?.accessToken;

    if (!token) {
      const refreshToken = tokenResponse?.data?.refreshToken;
      if (refreshToken) {
        const resRefreshAccessToken = await refreshAccessToken(refreshToken);
        token = resRefreshAccessToken?.data?.accessToken;
      }
    }

    if (!token) {
      throw new Error('Токен не найден или не обновлен');
    }

    socket = io(process.env.NEXT_PUBLIC_SOCKET_URL, {
      transports: ['websocket'],
      auth: {
        token: `Bearer ${token}`,
      },
    });
    socket.on('connect', () => {
      if (socket) {
        socket.emit(SubscribeEventEnum.JoinRooms);
      }
    });
  } catch (error) {
    console.error('Ошибка при инициализации сокета', error);
  }
};

export const getSocket = (): Socket | null => socket;
