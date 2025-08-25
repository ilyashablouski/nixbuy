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
  return (
    <div className={styles.root}>
      {categoriesList.map((item, index) => {
        const imageUrl = item.icon && item.icon.trim() !== '' 
          ? item.icon 
          : FALLBACK_IMAGE;
          
        return (
          <CustomLink key={item.id} href={`/announcements/${item.url}`} className={styles.link}>
            <Image
              src={imageUrl}
              alt={item.title}
              width={80}
              height={80}
              className={styles.img}
              style={{ objectFit: 'cover' }}
              loading={index < 6 ? "eager" : "lazy"}
              priority={index < 6}
              placeholder="blur"
              blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAhEAACAQMDBQAAAAAAAAAAAAABAgMABAUGIWGRkqGx0f/EABUBAQEAAAAAAAAAAAAAAAAAAAMF/8QAGhEAAgIDAAAAAAAAAAAAAAAAAAECEgMRkf/aAAwDAQACEQMRAD8AltJagyeH0AthI5xdrLcNM91BF5pX2HaH9bcfaSXWGaRmknyJckliyjqTzSlT54b6bk+h0R4DW9TUdQGHzqA="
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
