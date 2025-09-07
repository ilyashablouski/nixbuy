import { useEffect, useState } from 'react';
import Image from 'next/image';
import styles from './ImageViewer.module.scss';
import CloseIcon from '@/assets/icons/CloseIcon.svg';

interface ImageViewerProps {
  src: string;
  alt?: string;
  onClose: () => void;
}

export const ImageViewer = ({ src, alt = 'Image', onClose }: ImageViewerProps) => {
  const [imageSize, setImageSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [onClose]);

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div className={styles.overlay} onClick={handleBackdropClick}>
      <button className={styles.closeButton} onClick={onClose} aria-label="Закрыть">
        <CloseIcon />
      </button>
      
      <div className={styles.imageContainer}>
        <Image
          src={src}
          alt={alt}
          fill
          className={styles.image}
          quality={100}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 80vw, 70vw"
          onLoad={(e) => {
            const img = e.target as HTMLImageElement;
            setImageSize({ width: img.naturalWidth, height: img.naturalHeight });
          }}
        />
      </div>

      <div className={styles.toolbar}>
        <button 
          className={styles.downloadButton}
          onClick={() => {
            const link = document.createElement('a');
            link.href = src;
            link.download = alt || 'image';
            link.click();
          }}
        >
          Скачать
        </button>
      </div>
    </div>
  );
};