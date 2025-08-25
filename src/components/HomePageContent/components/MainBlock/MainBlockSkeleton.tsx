import styles from './MainBlock.module.scss';
import { Skeleton } from '@/components/Skeleton';

export const MainBlockSkeleton = () => {
  return (
    <section className={styles.root}>
      <div className={styles.wrapper}>
        <div className={styles.slider}>
          <div style={{ display: 'flex', gap: '24px' }}>
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i} style={{ minWidth: '320px', height: '200px' }}>
                <Skeleton 
                  height="200px" 
                  borderRadius="16px"
                  width="320px"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};