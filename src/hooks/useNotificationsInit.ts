import { useEffect } from 'react';

import { SubscribeEventEnum } from '@/app/api/chat/events';
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import { selectNotifications, setNotifications } from '@/store/slices/notifications/notificationsSlice';
import { selectSocket } from '@/store/slices/socketSlice';
import { INotification } from '@/types/notifications';

export const useNotificationsInit = () => {
  const socket = useAppSelector(selectSocket);
  const notifications = useAppSelector(selectNotifications);

  const dispatch = useAppDispatch();

  useEffect(() => {
    const initialize = () => {
      if (!socket) {
        console.error('[ERROR] Socket не инициализирован');
        return;
      }

      socket.on('connect', () => {
        socket.emit(SubscribeEventEnum.GetNotifications);

        socket.on(SubscribeEventEnum.GetNotifications, (payload: any) => {
          if (!payload?.ok || !payload.data) {
            console.error('[ERROR]', payload?.message);
            return;
          }

          const unread = payload.data.filter((n: INotification) => !n.read);

          dispatch(setNotifications(unread));
        });

        socket.on(SubscribeEventEnum.ReadNotification, (payload: any) => {
          socket.emit(SubscribeEventEnum.GetNotifications);
          if (!payload?.ok || !payload.data) {
            console.error('[ERROR]', payload?.message);
            return;
          }

          if (notifications?.length) {
            const newNotifications = notifications.filter((n) => n.id !== payload.data.id);

            dispatch(setNotifications(newNotifications));
          }
        });
      });
    };

    initialize();

    return () => {
      if (socket) {
        socket.off('connect');
        socket.off(SubscribeEventEnum.GetNotifications);
        socket.off(SubscribeEventEnum.ReadNotification);
      }
    };
  }, [socket]);

  const readNotification = (notificationId: number) => {
    if (socket) {
      socket.emit(SubscribeEventEnum.ReadNotification, { id: notificationId });
    }
  }

  return { readNotification }
};
