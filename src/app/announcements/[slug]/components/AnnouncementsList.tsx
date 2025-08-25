'use client';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import { AnnouncementListSkeleton } from './AnnouncementListSkeleton';
import styles from '../Announcements.module.scss';
import { getAnnouncements } from '@/api/announcement/announcement';
import { IAnnouncementsParams } from '@/app/create-announcement/types';
import { AnnouncementCard } from '@/components/AnnouncementCard/AnnouncementCard';
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import {
  selectFilteredAnnouncements,
  setFilteredAnnouncements,
} from '@/store/slices/announcement/announcementSlice';

interface AnnouncementsListProps {
  params: IAnnouncementsParams | null;
}

export const AnnouncementsList = ({ params }: AnnouncementsListProps) => {
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const dispatch = useAppDispatch();
  const filteredAnnouncements = useAppSelector(selectFilteredAnnouncements);

  useEffect(() => {
    let isCancelled = false;
    const abortController = new AbortController();

    const filterAnnouncements = async () => {
      try {
        setIsLoading(true);
        // Очищаем старые данные сразу при начале загрузки
        dispatch(setFilteredAnnouncements([]));
        
        if (!params) {
          return;
        }
        
        const data = await getAnnouncements(params, abortController.signal);
        
        // Проверяем, не был ли запрос отменён
        if (isCancelled) {
          return;
        }
        
        const filteredData = data.data.data;
        // Добавляем идентификатор запроса для избежания конфликтов
        const requestId = JSON.stringify(params);
        
        // Двойная проверка что данные актуальны
        if (!isCancelled && JSON.stringify(params) === requestId) {
          dispatch(setFilteredAnnouncements(filteredData));
        }
      } catch (e) {
        if (!isCancelled) {
          console.log(e);
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    };

    if (params && params.categoryIds && params.categoryIds.length > 0) {
      filterAnnouncements();
    } else {
      setIsLoading(false);
      // Очищаем данные если нет параметров
      dispatch(setFilteredAnnouncements([]));
    }

    return () => {
      isCancelled = true;
      abortController.abort();
    };
  }, [params, dispatch]);

  const handleGoAnnouncement = (id: number) => {
    router.push(`/announcement/${id}`);
  };

  if (isLoading) {
    return <AnnouncementListSkeleton />;
  }

  if (!filteredAnnouncements.length) {
    return <div className={styles.empty}>Объявления не найдены</div>;
  }

  return (
    <div className={styles.cardsList}>
      {filteredAnnouncements.map((announcement) => (
        <AnnouncementCard
          key={announcement.id}
          data={announcement}
          onClickCard={() => handleGoAnnouncement(announcement.id)}
        />
      ))}
    </div>
  );
};