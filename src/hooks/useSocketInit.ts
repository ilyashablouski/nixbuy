"use client"
import { useEffect, useState } from 'react';
import { Socket } from 'socket.io-client';

import { SubscribeEventEnum, EmitEventEnum } from '@/app/api/chat/events';
import { initializeSocket, getSocket } from '@/app/api/chat/socket';
import { useAppSelector } from '@/store/hooks/hooks';
import { selectIsUserAuth } from '@/store/slices/auth/isUserAuthSlice';

const useSocketInit = () => {
  const [socketObj, setSocketObj] = useState<Socket | null>(null);
  const isAuth = useAppSelector(selectIsUserAuth);

  useEffect(() => {
    let socket: Socket | null = null;

    const initialize = async () => {
      // Только инициализируем socket если пользователь авторизован
      if (!isAuth) {
        setSocketObj(null);
        return;
      }

      try {
        await initializeSocket();
        socket = getSocket();

        if (!socket) {
          return;
        }

        setSocketObj(socket);

        socket.on('connect', () => {
          if (socket) {
            console.log('[SOCKET-INIT] Socket connected - rooms are joined automatically by websocket.gateway.ts');
            // JoinRooms is now handled automatically by websocket.gateway.ts on connection
            // socket.emit(SubscribeEventEnum.JoinRooms);
            
            // socket.on(EmitEventEnum.JoinedRooms, (data) => {
            //   console.log('[SOCKET-INIT] Successfully joined rooms:', data);
            // });
          }
        });
      } catch (error) {
        console.error('Ошибка инициализации сокета:', error);
        setSocketObj(null);
      }
    };

    // Добавляем небольшую задержку чтобы не блокировать первый рендер
    const timeoutId = setTimeout(() => {
      initialize();
    }, 100);

    return () => {
      clearTimeout(timeoutId);
      if (socket) {
        // socket.off('connect');
        // socket.off(SubscribeEventEnum.JoinRooms);
      }
    };
  }, [isAuth]);

  return { socketObj }

};

export default useSocketInit;