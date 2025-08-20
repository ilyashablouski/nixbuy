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
      await initializeSocket();
      socket = getSocket();

      if (!socket || !isAuth) {
        return;
      }

      setSocketObj(socket);

      socket.on('connect', () => {
        if (socket) {
          console.log('[SOCKET-INIT] Socket connected, joining rooms...');
          socket.emit(SubscribeEventEnum.JoinRooms);
          
          socket.on(EmitEventEnum.JoinedRooms, (data) => {
            console.log('[SOCKET-INIT] Successfully joined rooms:', data);
          });
        }
      });
    };

    initialize().catch((error) => console.error('Ошибка инициализации:', error));

    return () => {
      if (socket) {
        // socket.off('connect');
        // socket.off(SubscribeEventEnum.JoinRooms);
      }
    };
  }, [isAuth]);

  return { socketObj }

};

export default useSocketInit;