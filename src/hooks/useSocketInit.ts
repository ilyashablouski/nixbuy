"use client"
import { useEffect, useState } from 'react';
import { Socket } from 'socket.io-client';

import { SubscribeEventEnum } from '@/app/api/chat/events';
import { initializeSocket, getSocket } from '@/app/api/chat/socket';

const useSocketInit = () => {
  const [socketObj, setSocketObj] = useState<Socket | null>(null);

  useEffect(() => {
    let socket: Socket | null = null;

    const initialize = async () => {
      await initializeSocket();
      socket = getSocket();

      if (!socket) {
        console.error('[ERROR] Socket не инициализирован');
        return;
      }

      setSocketObj(socket);

      socket.on('connect', () => {
        if (socket) {
          socket.emit(SubscribeEventEnum.JoinRooms);
        }
      });
    };

    initialize().catch((error) => console.error('Ошибка инициализации:', error));

    return () => {
      console.log('exit init')
      if (socket) {
        // socket.off('connect');
        socket.off(SubscribeEventEnum.JoinRooms);
      }
    };
  }, []);

  return { socketObj }

};

export default useSocketInit;