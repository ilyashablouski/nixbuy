"use client";
import { useEffect, useState } from "react";

import { MainBlock } from "./components/MainBlock";
import { SearchBlock } from "./components/SearchBlock";
import { SearchBlockSkeleton } from "./components/SearchBlock/SearchBlockSkeleton";
import styles from "./HomePageContent.module.scss";
import { getMainSearchCategories } from "@/api/categories/categories";
import { IMainCategories } from "@/types/categories";

const SearchBlockWithData = () => {
  const [searchList, setSearchList] = useState<IMainCategories[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const data = await getMainSearchCategories();
        setSearchList(data.data.data);
      } catch {
        setSearchList(null);
      } finally {
        setIsLoading(false);
      }
    };

    loadCategories();
  }, []);

  if (isLoading) {
    return <SearchBlockSkeleton />;
  }

  return <SearchBlock categoriesList={searchList} />;
};

export const HomePageContent = () => {
  return (
    <div className={styles.root}>
      <MainBlock />
      <SearchBlockWithData />
    </div>
  );
};
