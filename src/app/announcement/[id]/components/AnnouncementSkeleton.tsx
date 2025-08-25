import styles from '../Announcement.module.scss';
import { Skeleton } from '@/components/Skeleton';

export const AnnouncementSkeleton = () => {
  return (
    <main>
      <div className={styles.container}>
        <div className={styles.content}>
          {/* Gallery skeleton */}
          <div className={styles.gallery}>
            <Skeleton height="200px" borderRadius="16px" className={styles.galleryMain} />
            <div className={styles.galleryOthers}>
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} width="102px" height="54px" borderRadius="8px" />
              ))}
            </div>
          </div>
          
          {/* Content skeleton */}
          <div>
            {/* Title */}
            <div style={{ marginBottom: '24px' }}>
              <Skeleton height="32px" width="70%" />
            </div>
            
            {/* Description */}
            <div className={styles.description}>
              <div className={styles.label}>
                <Skeleton height="20px" width="80px" />
              </div>
              <div style={{ marginBottom: '8px' }}>
                <Skeleton height="16px" width="100%" />
              </div>
              <div style={{ marginBottom: '8px' }}>
                <Skeleton height="16px" width="85%" />
              </div>
              <Skeleton height="16px" width="60%" />
            </div>
            
            {/* Categories skeleton */}
            <div className={styles.categoriesList}>
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className={styles.categoryItem}>
                  <Skeleton height="24px" width="80px" borderRadius="8px" />
                  <div style={{ marginTop: '8px' }}>
                    <Skeleton height="16px" width="60px" />
                  </div>
                </div>
              ))}
            </div>
            
            {/* Seller label */}
            <div className={styles.label}>
              <Skeleton height="20px" width="70px" />
            </div>
            
            {/* Seller card skeleton */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
              <Skeleton width="48px" height="48px" borderRadius="50%" />
              <div>
                <div style={{ marginBottom: '4px' }}>
                  <Skeleton height="16px" width="120px" />
                </div>
                <Skeleton height="14px" width="80px" />
              </div>
            </div>
          </div>
          
          {/* Footer skeleton */}
          <div className={styles.footer}>
            <Skeleton height="48px" width="150px" borderRadius="12px" />
            <Skeleton height="40px" width="120px" borderRadius="8px" />
          </div>
        </div>
        
        {/* Chat skeleton */}
        <div className={styles.chatContainer}>
          <Skeleton height="100%" width="100%" borderRadius="16px" />
        </div>
      </div>
    </main>
  );
};