import { io, Socket } from 'socket.io-client';

import { getServerToken, refreshAccessToken } from '@/api/token/token';

let socket: Socket | null = null;

export const initializeSocket = async () => {
  try {
    console.log('[SOCKET] Initializing socket...');
    const tokenResponse = await getServerToken();
    let token = tokenResponse?.data?.accessToken;

    console.log('[SOCKET] Token response:', {
      hasAccessToken: !!tokenResponse?.data?.accessToken,
      hasRefreshToken: !!tokenResponse?.data?.refreshToken,
    });

    if (!token) {
      const refreshToken = tokenResponse?.data?.refreshToken;
      if (refreshToken) {
        console.log('[SOCKET] Attempting to refresh access token...');
        const resRefreshAccessToken = await refreshAccessToken(refreshToken);
        token = resRefreshAccessToken?.data?.accessToken;
        console.log('[SOCKET] Refresh result:', { hasToken: !!token });
      }
    }

    if (!token) {
      throw new Error('Токен не найден или не обновлен');
    }

    console.log('[SOCKET] Creating socket connection to:', process.env.NEXT_PUBLIC_SOCKET_URL);
    socket = io(process.env.NEXT_PUBLIC_SOCKET_URL, {
      transports: ['websocket'],
      auth: {
        token: `Bearer ${token}`,
      },
    });

    socket.on('connect', () => {
      console.log('[SOCKET] Connected successfully:', socket?.id);
    });

    socket.on('disconnect', (reason) => {
      console.log('[SOCKET] Disconnected:', reason);
    });

    socket.on('connect_error', (error) => {
      console.error('[SOCKET] Connection error:', error);
    });

  } catch (error) {
    console.error('[SOCKET] Ошибка при инициализации сокета', error);
  }
};

export const getSocket = (): Socket | null => socket;
