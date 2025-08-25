import styles from '../Announcements.module.scss';
import { Skeleton } from '@/components/Skeleton';

export const AnnouncementListSkeleton = () => {
  return (
    <div className={styles.cardsList}>
      {Array.from({ length: 12 }).map((_, i) => (
        <div key={i} className={styles.skeletonCard}>
          <Skeleton height="180px" borderRadius="12px" />
          <div style={{ marginTop: '12px' }}>
            <Skeleton height="20px" width="80%" />
          </div>
          <div style={{ marginTop: '8px' }}>
            <Skeleton height="16px" width="60%" />
          </div>
          <div style={{ marginTop: '8px' }}>
            <Skeleton height="24px" width="40%" />
          </div>
        </div>
      ))}
    </div>
  );
};