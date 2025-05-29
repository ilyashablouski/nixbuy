"use client"
import { useEffect } from 'react';
import { Socket } from 'socket.io-client';

import { SubscribeEventEnum } from '@/app/api/chat/events';
import { initializeSocket, getSocket } from '@/app/api/chat/socket';
import { useAppDispatch } from '@/store/hooks/hooks';
import { setSocket } from '@/store/slices/socketSlice';

const useSocketInit = () => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    let socket: Socket | null;

    const initialize = async () => {
      await initializeSocket();
      socket = getSocket();

      if (!socket) {
        console.error('[ERROR] Socket не инициализирован');
        return;
      }

      dispatch(setSocket(socket));

      socket.on('connect', () => {
        if (socket) {
          console.log("инициализация комнат")
          socket.emit(SubscribeEventEnum.JoinRooms);
        }
      });
    };

    initialize().catch((error) => console.error('Ошибка инициализации:', error));

    return () => {
      if (socket) {
        socket.off('connect');
        socket.off(SubscribeEventEnum.JoinRooms);
      }
    };
  }, []);
};

export default useSocketInit;