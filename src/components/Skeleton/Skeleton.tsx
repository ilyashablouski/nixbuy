import { FC } from 'react';

import styles from './Skeleton.module.scss';

interface SkeletonProps {
  width?: string | number;
  height?: string | number;
  borderRadius?: string | number;
  className?: string;
}

export const Skeleton: FC<SkeletonProps> = ({ 
  width = '100%', 
  height = '20px', 
  borderRadius = '4px',
  className = ''
}) => {
  return (
    <div 
      className={`${styles.skeleton} ${className}`}
      style={{ 
        width, 
        height, 
        borderRadius 
      }}
    />
  );
};