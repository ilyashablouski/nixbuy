import styles from './SearchBlock.module.scss';
import { Skeleton } from '@/components/Skeleton';
import { WidthWrapper } from '@/components/WidthWrapper';

export const SearchBlockSkeleton = () => {
  return (
    <div className={styles.root}>
      <WidthWrapper>
        <div className={styles.searchWrapper}>
          <Skeleton height="50px" borderRadius="8px" />
        </div>
        
        <div className={styles.categoriesGrid}>
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className={styles.categoryCard}>
              <Skeleton height="120px" borderRadius="12px" />
              <div style={{ marginTop: '12px' }}>
                <Skeleton height="16px" width="70%" />
              </div>
            </div>
          ))}
        </div>
      </WidthWrapper>
    </div>
  );
};