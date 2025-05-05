import Image from 'next/image';
import { FC } from 'react';

import styles from './SearchAppList.module.scss';
import { CustomLink } from '@/components/CustomLink';
import { CustomParagraph } from '@/components/CustomParagraph';
import { IMainCategories } from '@/types/categories';

interface IProps {
  categoriesList: IMainCategories[];
}

const FALLBACK_IMAGE = '/placeholder-image.jpg'; 

export const SearchAppList: FC<IProps> = ({ categoriesList }) => {
  console.log(categoriesList)
  return (
    <div className={styles.root}>
      {categoriesList.map((item) => {
        const imageUrl = item.icon && item.icon.trim() !== '' 
          ? item.icon 
          : FALLBACK_IMAGE;
          
        return (
          <CustomLink key={item.id} href={item.url || "/announcements"} className={styles.link}>
            <Image
              src={imageUrl}
              alt={item.title}
              width={80}
              height={80}
              className={styles.img}
            />
            <CustomParagraph as="b3" className={styles.title}>
              {item.title}
            </CustomParagraph>
          </CustomLink>
        );
      })}
    </div>
  );
};
