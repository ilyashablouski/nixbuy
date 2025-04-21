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

export default function Announcements() {
  const [activeChip, setActiveChip] = useState<IChip>({ id: 0, title: "Все" });
  const [filterModalOpened, setIsFilterModalOpened] = useState<boolean>(false);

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
            <FilterChip
              title="Все"
              onClickFilter={() => setActiveChip({ id: 0, title: "Все" })}
              isActive={activeChip.id === 0}
            />
            {filterChips.map((chip) =>
              <FilterChip
                key={chip.id}
                title={chip.title}
                onClickFilter={() => setActiveChip(chip)}
                onOpenSettings={() => setIsFilterModalOpened(true)}
                isActive={activeChip.id === chip.id}
                hasIcon
              />
            )}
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
              onClose={() => setIsFilterModalOpened(false)}
            />
          </BackgroundSubstrate>
        </Portal>
      )}
    </main>
  )
}