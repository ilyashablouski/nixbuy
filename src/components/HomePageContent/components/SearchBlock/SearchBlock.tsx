'use client';

import { useFormik } from 'formik';
import { FC, useEffect, useRef, useState } from 'react';

import styles from './SearchBlock.module.scss';
import { SearchAppList } from '../SearchAppList';
import { getMainSearchCategories } from '@/api';
import CircularSpinner from '@/components/CircularSpinner';
import { CustomInput } from '@/components/CustomInput';
import { WidthWrapper } from '@/components/WidthWrapper';
import { IMainCategories } from '@/types/categories';

interface IProps {
  categoriesList: IMainCategories[] | null;
}

export const SearchBlock: FC<IProps> = ({ categoriesList }) => {
  const [searchList, setSearchList] = useState<IMainCategories[] | null>(null);

  const debounceTimeout = useRef<NodeJS.Timeout | null>(null);
  const activeRequest = useRef<AbortController | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const formik = useFormik({
    initialValues: {
      searchValue: '',
    },
    onSubmit: () => {
      getSearchValue(formik.values.searchValue);
    },
  });

  const getSearchValue = async (searchValue: string) => {
    if (!searchValue) {
      setSearchList(null);
      return;
    }

    if (activeRequest.current) {
      activeRequest.current.abort();
    }

    const abortController = new AbortController();
    activeRequest.current = abortController;

    setIsLoading(true);

    try {
      const data = await getMainSearchCategories(searchValue, true, abortController.signal);

      setSearchList(data.data.data);
    } catch (error) {
      if (error instanceof Error) {
        if (error.name !== 'AbortError') {
          setSearchList(null);
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (debounceTimeout.current) {
      clearTimeout(debounceTimeout.current);
    }

    debounceTimeout.current = setTimeout(() => {
      getSearchValue(formik.values.searchValue);
    }, 400);

    return () => {
      if (debounceTimeout.current) {
        clearTimeout(debounceTimeout.current);
      }
    };
  }, [formik.values.searchValue]);

  return (
    <section className={styles.root}>
      <WidthWrapper className={styles.wrapper}>
        <>
          <form onSubmit={formik.handleSubmit}>
            <CustomInput
              id="mainSearchInput"
              name="searchValue"
              theme="search"
              placeholder="Поиск игр и приложений"
              className={styles.searchInput}
              value={formik.values.searchValue}
              onChange={formik.handleChange}
            />
          </form>

          {isLoading && (
            <div style={{ 
              textAlign: 'center', 
              opacity: 0,
              animation: 'fadeIn 0.3s ease-out forwards',
              padding: '20px'
            }}>
              <CircularSpinner width={50} height={50} />
            </div>
          )}

          {categoriesList && !isLoading && (
            <SearchAppList categoriesList={searchList ?? categoriesList} />
          )}
        </>
      </WidthWrapper>
    </section>
  );
};
