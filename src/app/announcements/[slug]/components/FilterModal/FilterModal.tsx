import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import styles from "./FilterModal.module.scss";
import { getAnnouncements } from "@/api/announcement/announcement";
import { IAnnouncementsParams, ISubcategoryFilter } from "@/app/create-announcement/types";
import { CustomButton } from "@/components/CustomButton";
import { CustomInput } from "@/components/CustomInput";
import { CustomParagraph } from "@/components/CustomParagraph";
import { CustomTitle } from "@/components/CustomTitle";
import { FilterChip } from "@/components/FilterChip";
import useWindowWidth from "@/hooks/useWindowWidth";
import { useAppDispatch, useAppSelector } from "@/store/hooks/hooks";
import { selectFilterParams, setFilteredAnnouncements, setFilterParams } from "@/store/slices/announcement/announcementSlice";

import CloseIcon from "@/assets/icons/CloseIcon.svg";
import LogoIcon from "@/assets/icons/LogoIcon.svg";

interface IProps {
  onClose: () => void;
  filterName: string;
  filterId: number;
  categoryId: number;
  allFilters: ISubcategoryFilter[];
  selectedSortFields: any[] | [];
  onSelectSortFields: (option: any) => void;
}

const getPrice = (value?: number) => {
  return value === 0 ? "" : `${value}`;
}

const getSelectedRanges = (filters: any, rangeFilters: any) => {
  if (filters) {
    const ranges = filters.filter((item: any) => !item.stringValue);

    const rangesObj = ranges.reduce((acc: any, current: any) => {
      acc[current.categoryFilterId] = {
        minValue: current?.minValue || "",
        maxValue: current?.maxValue || ""
      }

      return acc
    }, {});

    return rangesObj
  } else {
    return rangeFilters.reduce((acc: any, current: any) => {
      acc[current.id] = {
        minValue: "",
        maxValue: ""
      }

      return acc
    }, {});
  }

}

export const FilterModal = ({
  onClose,
  filterName,
  filterId,
  categoryId,
  allFilters,
  selectedSortFields,
  onSelectSortFields,
}: IProps) => {
  const filterParams = useAppSelector(selectFilterParams);
  
  // Разделяем фильтры по типам из отсортированного массива
  const rangeFilters = allFilters.filter(filter => filter.type === "range");

  const [priceMin, setPriceMin] = useState<string>(() => getPrice(filterParams?.valueFrom));
  const [priceMax, setPriceMax] = useState<string>(() => getPrice(filterParams?.valueTo));

  const [selectedRangeFilters, setSelectedRangeFilters] = useState<any>(() => getSelectedRanges(filterParams?.filterCriteria, rangeFilters));
  const [rangeErrors, setRangeErrors] = useState<{[key: string]: boolean}>({});
  const [priceError, setPriceError] = useState<boolean>(false);
  const [buttonInputValues, setButtonInputValues] = useState<{[key: string]: string}>({});

  const [dataCount, setDataCount] = useState<number>(0);
  const [isLoadingCount, setIsLoadingCount] = useState<boolean>(false);

  const timeoutId = useRef<ReturnType<typeof setTimeout> | null>(null);

  const windowWidth = useWindowWidth();
  const dispatch = useAppDispatch();

  // Функция валидации range полей
  const validateRangeField = (filterId: string, minValue: string, maxValue: string) => {
    const min = parseFloat(minValue);
    const max = parseFloat(maxValue);
    
    const hasError = minValue && maxValue && !isNaN(min) && !isNaN(max) && min > max;
    
    setRangeErrors(prev => ({
      ...prev,
      [filterId]: hasError
    } as {[key: string]: boolean}));
    
    return !hasError;
  };

  // Функция валидации цены
  const validatePriceFields = (minPrice: string, maxPrice: string) => {
    const min = parseFloat(minPrice);
    const max = parseFloat(maxPrice);
    
    const hasError = Boolean(minPrice && maxPrice && !isNaN(min) && !isNaN(max) && min > max);
    setPriceError(hasError);
    
    return !hasError;
  };

  const debounce = (func: () => void, delay: number) => {
    return function () {
      clearTimeout(timeoutId.current as ReturnType<typeof setTimeout>);
      timeoutId.current = setTimeout(func, delay);
    }
  }

  useEffect(() => {
    const handleApply = () => {
      const ranges = [];

      for (const key of Object.keys(selectedRangeFilters)) {
        const itemRange: any = {}

        if (!!selectedRangeFilters[key].minValue) {
          itemRange.categoryFilterId = +key;
          itemRange.minValue = +selectedRangeFilters[key].minValue;
          ranges.push(itemRange);
        }

        if (!!selectedRangeFilters[key].maxValue) {
          itemRange.categoryFilterId = +key;
          itemRange.maxValue = +selectedRangeFilters[key].maxValue;
          ranges.push(itemRange);
        }

      }

      const categoryIds = [String(categoryId)];
      const filterCriteria = [...selectedSortFields, ...ranges];
      const valueFrom = Number(priceMin);
      const valueTo = Number(priceMax);

      const params = {
        filterId,
        categoryIds,
        filterCriteria,
        valueFrom,
        valueTo,
      }

      dispatch(setFilterParams(params));
      filterAnnouncements(params);
    }

    debounce(handleApply, 500)();
  }, [priceMax, priceMin, selectedSortFields, selectedRangeFilters]);

  const filterAnnouncements = async (params: IAnnouncementsParams) => {
    try {
      setIsLoadingCount(true);
      const data = await getAnnouncements(params);
      const filteredData = data.data.data;
      setDataCount(filteredData.length);
      dispatch(setFilteredAnnouncements(filteredData));
    } catch (e) {
      console.log(e);
    } finally {
      setIsLoadingCount(false);
    }
  };

  const handleReset = () => {
    setPriceMin("");
    setPriceMax("");
    onSelectSortFields(null);
    setButtonInputValues({});

    const defaultRanges = rangeFilters.reduce((acc: any, current: any) => {
      acc[current.id] = {
        minValue: "",
        maxValue: ""
      }

      return acc
    }, {});
    setSelectedRangeFilters(defaultRanges);
  }

  const handleBackgroundClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const renderModalHeader = () => {
    if (windowWidth) {
      if (windowWidth > 768 - 0.2) {
        return (
          <CustomButton
            theme="imageOutline"
            className={styles.closeBtn}
            onClick={onClose}
          >
            <CloseIcon className={styles.closeIcon} />
          </CustomButton>
        )
      }

      return (
        <div className={styles.header}>
          <Link href="/" className={styles.logoLink}>
            <LogoIcon className={styles.logo} />
          </Link>
          <CustomButton
            theme="imageOutline"
            className={styles.closeBtn}
            onClick={onClose}
          >
            <CloseIcon className={styles.closeIcon} />
          </CustomButton>
        </div>
      )
    }
  }

  return (
    <div className={styles.root} onClick={handleBackgroundClick}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        {renderModalHeader()}
        <div>
        <CustomTitle as="h4" className={styles.modalTitle}>
          {filterName}
        </CustomTitle>
        <div className={styles.filterFields}>
          {allFilters.map((filter) => (
            filter.type === "button" ? (
              <div key={filter.id} className={styles.fieldsContainer}>
                <CustomParagraph as="b2" className={styles.fieldTitle}>
                  {filter.name}
                </CustomParagraph>
                {filter.options?.length ? (
                  <div className={styles.chips}>
                    {filter.options.map((field) => (
                      <FilterChip
                        key={`${filter.id}-${field}`}
                        title={field}
                        type="square"
                        onClickFilter={() => onSelectSortFields({ categoryFilterId: filter.id, stringValue: field })}
                        isActive={!!selectedSortFields.find((item) => item.stringValue === field)}
                        className={styles.chipItem}
                      />
                    ))}
                  </div>
                ) : (
                  <CustomInput
                    id={`button-filter-${filter.id}`}
                    name={`buttonFilter${filter.id}`}
                    theme="valueMoney"
                    placeholder={`Введите ${filter.name.toLowerCase()}`}
                    type="text"
                    autoComplete="off"
                    value={buttonInputValues[filter.id] || ""}
                    onChange={(e) => {
                      const value = e.target.value;
                      setButtonInputValues(prev => ({
                        ...prev,
                        [filter.id]: value
                      }));
                      
                      if (value.trim()) {
                        onSelectSortFields({ 
                          categoryFilterId: filter.id, 
                          stringValue: value.trim() 
                        });
                      }
                    }}
                    className={styles.fieldInput}
                  />
                )}
              </div>
            ) : (
              <div key={filter.id} className={styles.rangeFields}>
                <CustomParagraph as="b2" className={styles.fieldTitle}>
                  {filter.name}
                </CustomParagraph>
                <div className={styles.fields}>
                  <CustomInput
                    id={`rangeMin-${filter.id}`}
                    name={`rangeMin${filter.id}`}
                    theme="valueMoney"
                    placeholder={`от ${filter.minValue}`}
                    type="number"
                    autoComplete="off"
                    min={filter.minValue!}
                    max={String(filter.maxValue!)}
                    value={selectedRangeFilters[filter.id]?.minValue}
                    onChange={(e) => {
                      const newMinValue = e.target.value;
                      const currentMaxValue = selectedRangeFilters[filter.id]?.maxValue || "";
                      
                      setSelectedRangeFilters({
                        ...selectedRangeFilters,
                        [filter.id]: {
                          minValue: newMinValue,
                          maxValue: currentMaxValue
                        }
                      });
                      
                      // Валидация
                      validateRangeField(filter.id.toString(), newMinValue, currentMaxValue);
                    }}
                    className={styles.fieldInput}
                    nameMoney={filter.unit || undefined}
                    isError={rangeErrors[filter.id.toString()]}
                  />
                  <CustomInput
                    id={`rangeMax-${filter.id}`}
                    name={`rangeMax${filter.id}`}
                    theme="valueMoney"
                    placeholder={`до ${filter.maxValue}`}
                    type="number"
                    autoComplete="off"
                    min={filter.minValue!}
                    max={String(filter.maxValue!)}
                    value={selectedRangeFilters[filter.id]?.maxValue}
                    onChange={(e) => {
                      const newMaxValue = e.target.value;
                      const currentMinValue = selectedRangeFilters[filter.id]?.minValue || "";
                      
                      setSelectedRangeFilters({
                        ...selectedRangeFilters,
                        [filter.id]: {
                          maxValue: newMaxValue,
                          minValue: currentMinValue
                        }
                      });
                      
                      // Валидация
                      validateRangeField(filter.id.toString(), currentMinValue, newMaxValue);
                    }}
                    className={styles.fieldInput}
                    nameMoney={filter.unit || undefined}
                    isError={rangeErrors[filter.id.toString()]}
                  />
                </div>
              </div>
            )
          ))}
          <div className={styles.rangeFields}>
            <CustomParagraph as="b2" className={styles.fieldTitle}>
              Цена, ₽
            </CustomParagraph>
            <div className={styles.fields}>
              <CustomInput
                id="priceMin"
                name="priceMin"
                theme="valueMoney"
                placeholder="от"
                type="number"
                autoComplete="off"
                min={0}
                value={priceMin}
                onChange={(e) => {
                  const newMinPrice = e.target.value;
                  setPriceMin(newMinPrice);
                  validatePriceFields(newMinPrice, priceMax);
                }}
                className={styles.fieldInput}
                isError={priceError}
              />
              <CustomInput
                id="priceMax"
                name="priceMax"
                theme="valueMoney"
                placeholder="до"
                type="number"
                autoComplete="off"
                min={0}
                value={priceMax}
                onChange={(e) => {
                  const newMaxPrice = e.target.value;
                  setPriceMax(newMaxPrice);
                  validatePriceFields(priceMin, newMaxPrice);
                }}
                className={styles.fieldInput}
                isError={priceError}
              />
            </div>
          </div>
        </div>
        <div className={styles.modalFooter}>
          <CustomButton
            type="reset"
            theme="outline2"
            className={styles.submitBtn}
            onClick={handleReset}
          >
            Сбросить
          </CustomButton>
          <CustomButton
            type="button"
            theme="tertiary"
            className={styles.applyBtn}
            onClick={onClose}
          >
            Показать {isLoadingCount ? (
              <span className={styles.skeleton}>...</span>
            ) : dataCount} товаров
          </CustomButton>
        </div>
        </div>
      </div>
    </div>
  )
}