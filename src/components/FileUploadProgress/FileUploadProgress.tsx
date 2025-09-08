import { useEffect, useState } from 'react';

import styles from './FileUploadProgress.module.scss';

import CloseIcon from '@/assets/icons/CloseIcon.svg';
import FileDocumentIcon from '@/assets/icons/FileDocumentIcon.svg';
import FileIcon from '@/assets/icons/FileIcon.svg';
import FileImageIcon from '@/assets/icons/FileImageIcon.svg';
import FileVideoIcon from '@/assets/icons/FileVideoIcon.svg';

interface FileUploadProgressProps {
  fileName: string;
  fileType: 'image' | 'video' | 'document' | 'file';
  progress: number;
  onCancel?: () => void;
}

export const FileUploadProgress = ({ 
  fileName, 
  fileType, 
  progress, 
  onCancel 
}: FileUploadProgressProps) => {
  const [animatedProgress, setAnimatedProgress] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimatedProgress(progress);
    }, 100);
    return () => clearTimeout(timer);
  }, [progress]);

  const getFileIcon = () => {
    switch (fileType) {
      case 'image':
        return <FileImageIcon />;
      case 'video':
        return <FileVideoIcon />;
      case 'document':
        return <FileDocumentIcon />;
      default:
        return <FileIcon />;
    }
  };

  const isCompleted = progress >= 100;

  return (
    <div className={`${styles.container} ${isCompleted ? styles.completed : ''}`}>
      <div className={styles.fileInfo}>
        <div className={styles.fileIcon}>
          {getFileIcon()}
        </div>
        <div className={styles.fileDetails}>
          <p className={styles.fileName}>{fileName}</p>
          <div className={styles.progressBar}>
            <div 
              className={styles.progressFill} 
              style={{ width: `${animatedProgress}%` }}
            />
          </div>
          <p className={styles.progressText}>
            {isCompleted ? 'Отправлено' : `Загрузка ${Math.round(progress)}%`}
          </p>
        </div>
        {!isCompleted && onCancel && (
          <button 
            className={styles.cancelButton} 
            onClick={onCancel}
            aria-label="Отменить загрузку"
          >
            <CloseIcon />
          </button>
        )}
      </div>
    </div>
  );
};