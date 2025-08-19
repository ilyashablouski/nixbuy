'use client';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

import styles from './Announcements.module.scss';
import { FilterModal } from './components/FilterModal';
import { getCategoryInfo } from '@/api';
import { getAnnouncements } from '@/api/announcement/announcement';
import {
  IAnnouncementsParams,
  ICategory,
  IFilter,
} from '@/app/create-announcement/types';
import { AnnouncementCard } from '@/components/AnnouncementCard/AnnouncementCard';
import { BackgroundSubstrate } from '@/components/BackgroundSubstrate';
import { CustomTitle } from '@/components/CustomTitle';
import { FilterChip } from '@/components/FilterChip';
import { Portal } from '@/components/Portal';
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import {
  selectFilteredAnnouncements,
  selectFilterParams,
  setFilteredAnnouncements,
  setFilterParams,
} from '@/store/slices/announcement/announcementSlice';

interface IProps {
  params: Promise<{ slug: string }>;
}

export default function Announcements({ params }: IProps) {
  const [categoryData, setCategoryData] = useState<ICategory | null>(null);
  const [activeChip, setActiveChip] = useState<IFilter>({ id: 0, title: 'Все' });
  const [filterModalOpened, setIsFilterModalOpened] = useState<boolean>(false);
  const [selectedSortFields, setSelectedSortFields] = useState<any[]>([]);
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);
  const [isLongDescription, setIsLongDescription] = useState(false);

  const descriptionRef = useRef<HTMLParagraphElement>(null);

  const filteredAnnouncements = useAppSelector(selectFilteredAnnouncements);
  const filterParams = useAppSelector(selectFilterParams);

  const router = useRouter();
  const dispatch = useAppDispatch();

  const filteredCustomFields = activeChip.customFields?.filter((field) => field.id !== 'price');

  useEffect(() => {
    getCategoryData();
  }, []);

  useEffect(() => {
    if (categoryData?.id) {
      const id = String(categoryData.id);
      const params = { categoryIds: [id] };
      dispatch(setFilterParams(params));
      filterAnnouncements(params);
    }
  }, [categoryData]);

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

  const getCategoryData = async () => {
    try {
      const { slug } = await params;
      const { data } = await getCategoryInfo(slug);
      setCategoryData(data?.data);
    } catch (e) {
      console.log(e);
    }
  };

  const toggleDescription = () => {
    setIsDescriptionExpanded(!isDescriptionExpanded);
  };

  const filterAnnouncements = async (params: IAnnouncementsParams) => {
    try {
      const data = await getAnnouncements(params);
      const filteredData = data.data.data;
      dispatch(setFilteredAnnouncements(filteredData));
    } catch (e) {
      console.log(e);
    }
  };

  const handleGoAnnouncement = (id: number) => {
    router.push(`/announcement/${id}`);
  };

  const renderFiltersBtn = () => {
    if (activeChip.id !== 0) {
      return (
        <FilterChip
          title="Фильтры"
          icon="settings"
          onClickFilter={() => setIsFilterModalOpened(true)}
          isActive={false}
        />
      );
    }
  };

  const renderSelectedFilters = () => {
    if (selectedSortFields.length) {
      return selectedSortFields.map((field) => (
        <FilterChip
          key={field.stringValue}
          title={field.stringValue}
          icon="close"
          onClose={() => removeSelectedField(field.stringValue)}
          isActive
        />
      ));
    }
  };

  const onClickFilter = (chip: IFilter) => {
    const params: IAnnouncementsParams = {
      categoryIds: [String(categoryData!.id)],
    };

    if (chip.id !== 0) {
      params.filterId = chip.id;
    }

    setActiveChip(chip);
    setSelectedSortFields([]);
    dispatch(setFilterParams(params));
    filterAnnouncements(params);
  };

  const onSelectSortFields = (newChip: any | null) => {
    const isChipSelected = !!selectedSortFields.find((chip) => chip.stringValue === newChip?.stringValue);

    if (newChip) {
      if (isChipSelected) {
        const newFields = selectedSortFields.filter((field) => field.stringValue !== newChip.stringValue);
        setSelectedSortFields(() => newFields);
      } else {
        setSelectedSortFields((prev) => [...prev, newChip]);
      }
    } else {
      setSelectedSortFields([]);
    }
  };

  const removeSelectedField = (stringValue: string) => {
    const newFields = selectedSortFields.filter((field) => field.stringValue !== stringValue);
    const newParams = {
      ...filterParams,
      optionId: newFields.map(({ id }) => id),
    };
    setSelectedSortFields(() => newFields);
    dispatch(setFilterParams(newParams));
    filterAnnouncements(newParams);
  };

  return (
    <main>
      <div className={styles.content}>
        {categoryData?.headerImage && (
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
        <div>
          <CustomTitle as="h1" className={styles.pageTitle}>
            {categoryData?.title}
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
          <div className={styles.filterBar}>
            <div className={styles.mainChips}>
              <FilterChip
                title="Все"
                onClickFilter={() => onClickFilter({ id: 0, title: 'Все' })}
                isActive={activeChip.id === 0}
              />
              {categoryData?.filters.map((chip) => (
                <FilterChip
                  key={chip.id}
                  title={chip.title}
                  onClickFilter={() => onClickFilter(chip)}
                  isActive={activeChip.id === chip.id}
                />
              ))}
            </div>
            <div className={styles.filters}>
              {renderFiltersBtn()}
              {renderSelectedFilters()}
            </div>
          </div>
          {!!filteredAnnouncements.length ? (
            <div className={styles.cardsList}>
              {filteredAnnouncements.map((announcement) => (
                <AnnouncementCard
                  key={announcement.id}
                  data={announcement}
                  onClickCard={() => handleGoAnnouncement(announcement.id)}
                />
              ))}
            </div>
          ) : (
            <div className={styles.empty}>Объявления не найдены</div>
          )}
          {activeChip.FilterGroupsModel?.description2 && (
            <p className={styles.description}>
              {activeChip.FilterGroupsModel?.description2}
            </p>
          )}
        </div>
      </div>
      {filterModalOpened && (
        <Portal>
          <BackgroundSubstrate className={styles.modalBg}>
            <FilterModal
              filterName={activeChip.title}
              filterId={activeChip.id}
              categoryId={categoryData!.id}
              sortFields={filteredCustomFields || []}
              onSelectSortFields={onSelectSortFields}
              selectedSortFields={selectedSortFields}
              onClose={() => setIsFilterModalOpened(false)}
            />
          </BackgroundSubstrate>
        </Portal>
      )}
    </main>
  );
}
