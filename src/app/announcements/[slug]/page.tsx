"use client"
import Image from "next/image";
import { useState } from "react";

import styles from './Announcements.module.scss';
import brawlPic from './brawl.png';
import { FilterModal } from "./components/FilterModal";
import { filterChips, IChip } from "./constants";
import { AnnouncementCard } from "@/components/AnnouncementCard/AnnouncementCard";
import { BackgroundSubstrate } from "@/components/BackgroundSubstrate";
import { CustomTitle } from "@/components/CustomTitle";
import { FilterChip } from "@/components/FilterChip";
import { Portal } from "@/components/Portal";

interface IProps {
  params: Promise<{ slug: string }>;
}

export default function Announcements({
  params
}: IProps) {
  const [activeChip, setActiveChip] = useState<IChip>({ id: 0, title: "Все" });
  const [filterModalOpened, setIsFilterModalOpened] = useState<boolean>(false);
  const [selectedSortFields, setSelectedSortFields] = useState<IChip[]>([]);

  // const { slug } = await params;

  const renderFiltersBtn = () => {
    if (activeChip.id !== 0) {
      return (
        <FilterChip
          title="Фильтры"
          icon="settings"
          onClickFilter={() => setIsFilterModalOpened(true)}
          isActive={false}
        />
      )
    }
  }

  const renderSelectedFilters = () => {
    if (selectedSortFields.length) {
      return (
        selectedSortFields.map((field) => (
          <FilterChip
            key={field.id}
            title={field.title}
            icon="close"
            onClose={() => removeSelectedField(field.id)}
            isActive
          />
        ))
      )
    }
  }

  const onClickFilter = (chip: IChip) => {
    setActiveChip(chip);
    setSelectedSortFields([]);
  }

  const onSelectSortFields = (newChip: IChip | null) => {
    const isChipSelected = !!selectedSortFields.find((chip) => chip.id === newChip?.id);

    if (newChip) {

      if (isChipSelected) {
        const newFields = selectedSortFields.filter((field) => field.id !== newChip.id);
        setSelectedSortFields(() => newFields);
      } else {
        setSelectedSortFields((prev) => [...prev, newChip]);
      }

    } else {
      setSelectedSortFields([]);
    }
  }

  const removeSelectedField = (fieldId: number) => {
    const newFields = selectedSortFields.filter((field) => field.id !== fieldId);
    setSelectedSortFields(() => newFields);
  }

  return (
    <main>
      <div className={styles.content}>
        <Image
          src={brawlPic}
          alt="Баннер"
          className={styles.banner}
        />
        <div>
          <CustomTitle as="h1" className={styles.pageTitle}>
            Brawl Stars
          </CustomTitle>
          <div className={styles.filterBar}>
            <div className={styles.mainChips}>
              <FilterChip
                title="Все"
                onClickFilter={() => onClickFilter({ id: 0, title: "Все" })}
                isActive={activeChip.id === 0}
              />
              {filterChips.map((chip) =>
                <FilterChip
                  key={chip.id}
                  title={chip.title}
                  onClickFilter={() => onClickFilter(chip)}
                  isActive={activeChip.id === chip.id}
                />
              )}
            </div>
            <div className={styles.filters}>
              {renderFiltersBtn()}
              {renderSelectedFilters()}
            </div>
          </div>
          <div className={styles.cardsList}>
            <AnnouncementCard />
            <AnnouncementCard />
            <AnnouncementCard />
            <AnnouncementCard />
            <AnnouncementCard />
          </div>
        </div>
      </div>
      {filterModalOpened && (
        <Portal>
          <BackgroundSubstrate className={styles.modalBg}>
            <FilterModal
              filterName={activeChip.title}
              sortFields={activeChip.sortFields || []}
              onSelectSortFields={onSelectSortFields}
              selectedSortFields={selectedSortFields}
              onClose={() => setIsFilterModalOpened(false)}
            />
          </BackgroundSubstrate>
        </Portal>
      )}
    </main>
  )
}