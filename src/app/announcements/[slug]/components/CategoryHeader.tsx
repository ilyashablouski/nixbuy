'use client';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';

import styles from '../Announcements.module.scss';
import { ICategory, IFilter } from '@/app/create-announcement/types';
import { CustomTitle } from '@/components/CustomTitle';

interface CategoryHeaderProps {
  categoryData: ICategory | null;
  activeChip: IFilter;
}

export const CategoryHeader = ({ categoryData, activeChip }: CategoryHeaderProps) => {
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);
  const [isLongDescription, setIsLongDescription] = useState(false);
  const descriptionRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const checkHeight = () => {
      if (descriptionRef.current) {
        setIsLongDescription(descriptionRef.current.scrollHeight > 65);
      }
    };

    checkHeight();
    window.addEventListener('resize', checkHeight);

    return () => window.removeEventListener('resize', checkHeight);
  }, [categoryData?.description]);

  const toggleDescription = () => {
    setIsDescriptionExpanded(!isDescriptionExpanded);
  };

  if (!categoryData) return null;

  return (
    <>
      {categoryData.headerImage && (
        <Image
          src={categoryData.headerImage}
          width={100}
          height={280}
          alt="Баннер"
          className={styles.banner}
          quality={100}
          unoptimized={true}
          priority
        />
      )}
      <CustomTitle as="h1" className={styles.pageTitle}>
        {categoryData.title}
      </CustomTitle>
      {activeChip.FilterGroupsModel?.description1 && (
        <div>
          <p
            ref={descriptionRef}
            className={`${styles.description} ${
              isLongDescription && !isDescriptionExpanded ? styles.collapsed : ''
            }`}
          >
            {activeChip.FilterGroupsModel?.description1}
          </p>
          {isLongDescription && (
            <button onClick={toggleDescription} className={styles.readMoreBtn}>
              {isDescriptionExpanded ? 'Скрыть' : 'Читать далее'}
            </button>
          )}
        </div>
      )}
    </>
  );
};