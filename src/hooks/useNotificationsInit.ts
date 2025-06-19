import { useContext, useEffect } from 'react';

import { SubscribeEventEnum } from '@/app/api/chat/events';
import { SocketContext } from '@/app/wrapper';
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import { selectNotifications, setNotifications } from '@/store/slices/notifications/notificationsSlice';
import { INotification } from '@/types/notifications';

export const useNotificationsInit = () => {
  const notifications = useAppSelector(selectNotifications);
  const socket = useContext(SocketContext);

  const dispatch = useAppDispatch();

  useEffect(() => {
    const initialize = () => {
      if (!socket) {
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

        socket.on(SubscribeEventEnum.ReadNotifications, (payload: any) => {
          socket.emit(SubscribeEventEnum.GetNotifications);

          if (!payload?.ok || !payload.data) {
            console.error('[ERROR]', payload?.message);
            return;
          }

          dispatch(setNotifications([]));
        })
      });
    };

    initialize();

    return () => {
      if (socket) {
        // socket.off('connect');
        // socket.off(SubscribeEventEnum.GetNotifications);
        // socket.off(SubscribeEventEnum.ReadNotification);
      }
    };
  }, [dispatch, notifications, socket]);

  const readNotification = (notificationId: number) => {
    if (socket) {
      socket.emit(SubscribeEventEnum.ReadNotification, { id: notificationId });
    }
  }

  const readAllNotifications = () => {
    if (socket) {
      socket.emit(SubscribeEventEnum.ReadNotifications);
    }
  }

  return { readNotification, readAllNotifications }
};
