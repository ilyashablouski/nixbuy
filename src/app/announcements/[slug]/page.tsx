'use client';
import { useEffect, useState } from 'react';

import styles from './Announcements.module.scss';
import { AnnouncementsList } from './components/AnnouncementsList';
import { CategoryHeader } from './components/CategoryHeader';
import { FilterModal } from './components/FilterModal';
import { getCategoryInfo, getServerToken, getSubcategoryFilters } from '@/api';
import {
  IAnnouncementsParams,
  ICategory,
  IFilter,
  ISubcategoryFilter,
} from '@/app/create-announcement/types';
import { FilterChip } from '@/components/FilterChip';
import { Portal } from '@/components/Portal';
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import {
  selectFilterParams,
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

  const [buttonFilters, setButtonFilters] = useState<ISubcategoryFilter[]>([]);
  const [rangeFilters, setRangeFilters] = useState<ISubcategoryFilter[]>([]);
  const [allFilters, setAllFilters] = useState<ISubcategoryFilter[]>([]);

  const filterParams = useAppSelector(selectFilterParams);
  const dispatch = useAppDispatch();

  useEffect(() => {
    let isCancelled = false;
    
    const loadData = async () => {
      try {
        await getCategoryData();
      } catch (e) {
        if (!isCancelled) {
          console.log(e);
        }
      }
    };
    
    loadData();
    
    return () => {
      isCancelled = true;
    };
  }, [params]); // Теперь перезагружается при изменении params (slug)

  useEffect(() => {
    if (categoryData?.id) {
      const id = String(categoryData.id);
      const params = { categoryIds: [id] };
      dispatch(setFilterParams(params));
    }
  }, [categoryData]);

  useEffect(() => {
    const getAllFilters = async () => {
      try {
        // Добавляем небольшую задержку чтобы не блокировать рендеринг
        await new Promise(resolve => setTimeout(resolve, 50));
        
        const { data } = await getSubcategoryFilters(categoryData!.id, activeChip.id);

        // Сортируем все фильтры по sortOrder
        const sortedFilters = data.sort((a, b) => a.sortOrder - b.sortOrder);
        
        const buttons = sortedFilters.filter((item) => item.type === "button");
        const ranges = sortedFilters.filter((item) => item.type === "range");

        setAllFilters(sortedFilters);
        setButtonFilters(buttons);
        setRangeFilters(ranges);

      } catch (e) {
        console.log(e);
      }
    };

    if (categoryData && categoryData.id && activeChip.id !== undefined) {
      getAllFilters()
    } else {
      setAllFilters([]);
      setButtonFilters([]);
      setRangeFilters([]);
    }
  }, [activeChip, categoryData]);

  const getCategoryData = async () => {
    try {
      // Очищаем старые данные категории
      setCategoryData(null);
      // Сбрасываем активный чип на "Все"
      setActiveChip({ id: 0, title: 'Все' });
      
      const { slug } = await params;
      const { data } = await getCategoryInfo(slug);
      setCategoryData(data?.data);
    } catch (e) {
      console.log(e);
    }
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
    const newFields = selectedSortFields.filter((field) => field.stringValue && field.stringValue !== stringValue);

    const newParams = {
      ...filterParams,
      filterCriteria: newFields.map((value) => value),
    };
    setSelectedSortFields(() => newFields);
    dispatch(setFilterParams(newParams));
  };

  if (!categoryData) {
    return (
      <main>
        <div className={styles.content}>
          <div className={styles.loadingSkeleton}>
            <div style={{ marginBottom: '40px' }}>
              <div style={{ width: '100%', height: '280px', backgroundColor: 'var(--bg-disable, #FFFFFF1F)', borderRadius: '24px', marginBottom: '20px' }}></div>
            </div>
            <div style={{ width: '300px', height: '40px', backgroundColor: 'var(--bg-disable, #FFFFFF1F)', borderRadius: '8px', marginBottom: '24px' }}></div>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} style={{ width: '80px', height: '36px', backgroundColor: 'var(--bg-disable, #FFFFFF1F)', borderRadius: '18px' }}></div>
              ))}
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main>
      <div className={styles.content}>
        <CategoryHeader categoryData={categoryData} activeChip={activeChip} />
        <div>
          <div className={styles.filterBar}>
            <div className={styles.mainChips}>
              <FilterChip
                title="Все"
                onClickFilter={() => onClickFilter({ id: 0, title: 'Все' })}
                isActive={activeChip.id === 0}
              />
              {categoryData.filters.map((chip) => (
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
          <AnnouncementsList params={filterParams || null} />
          {activeChip.FilterGroupsModel?.description2 && (
            <p className={styles.description}>
              {activeChip.FilterGroupsModel?.description2}
            </p>
          )}
        </div>
      </div>
      {filterModalOpened && (
        <Portal>
          <FilterModal
            filterName={activeChip.title}
            filterId={activeChip.id}
            categoryId={categoryData.id}
            allFilters={allFilters}
            onSelectSortFields={onSelectSortFields}
            selectedSortFields={selectedSortFields}
            onClose={() => setIsFilterModalOpened(false)}
          />
        </Portal>
      )}
    </main>
  );
}
