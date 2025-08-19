import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import styles from "./FilterModal.module.scss";
import { getServerToken, getSubcategoryFilters } from "@/api";
import { getAnnouncements } from "@/api/announcement/announcement";
import { IAnnouncementsParams, ICustomField, ISubcategoryFilter } from "@/app/create-announcement/types";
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
  sortFields: ICustomField[] | [];
  selectedSortFields: any[] | [];
  onSelectSortFields: (option: any) => void;
}

const getPrice = (value?: number) => {
  return value === 0 ? "" : `${value}`;
}

export const FilterModal = ({
  onClose,
  filterName,
  filterId,
  categoryId,
  sortFields,
  selectedSortFields,
  onSelectSortFields,
}: IProps) => {
  const filterParams = useAppSelector(selectFilterParams);

  const [priceMin, setPriceMin] = useState<string>(() => getPrice(filterParams?.valueFrom));
  const [priceMax, setPriceMax] = useState<string>(() => getPrice(filterParams?.valueTo));

  const [buttonFilter, setButtonFilter] = useState<ISubcategoryFilter | null>(null);
  const [rangeFilters, setRangeFilters] = useState<ISubcategoryFilter[]>([]);

  const [selectedRangeFilters, setSelectedRangeFilters] = useState<any>({});

  /* 
  
   const a = {
    6: {
     minValue: 3,
     maxValue: 4
    }
   }
  */

  const [dataCount, setDataCount] = useState<number>(0);

  const timeoutId = useRef<ReturnType<typeof setTimeout> | null>(null);

  const windowWidth = useWindowWidth();
  const dispatch = useAppDispatch();

  const debounce = (func: () => void, delay: number) => {
    return function () {
      clearTimeout(timeoutId.current as ReturnType<typeof setTimeout>);
      timeoutId.current = setTimeout(func, delay);
    }
  }

  useEffect(() => {
    const getAllFilters = async () => {
      try {
        const {
          data: { accessToken },
        } = await getServerToken();

        const { data } = await getSubcategoryFilters(categoryId, filterId, accessToken);

        const button = data.filter((item) => item.type === "button");
        const ranges = data.filter((item) => item.type === "range");

        setButtonFilter(button[0]);
        setRangeFilters(ranges);

      } catch (e) {
        console.log(e);
      }
    };

    getAllFilters()
  }, []);

  useEffect(() => {
    const handleApply = () => {
      const ranges = [];

      for (const key of Object.keys(selectedRangeFilters)) {
        const itemRange: any = {}

        if (!!selectedRangeFilters[key].minValue.length) {
          itemRange.categoryFilterId = +key;
          itemRange.minValue = +selectedRangeFilters[key].minValue;
          ranges.push(itemRange);
        }

        if (!!selectedRangeFilters[key].maxValue.length) {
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
      const data = await getAnnouncements(params);
      const filteredData = data.data.data;
      setDataCount(filteredData.length);
      dispatch(setFilteredAnnouncements(filteredData));
    } catch (e) {
      console.log(e);
    }
  };

  const handleReset = () => {
    setPriceMin("");
    setPriceMax("");
    onSelectSortFields(null);
    setSelectedRangeFilters(null);
  }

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
    <div className={styles.root}>
      {renderModalHeader()}
      <div>
        <CustomTitle as="h4" className={styles.modalTitle}>
          {filterName}
        </CustomTitle>
        <div className={styles.filterFields}>
          {buttonFilter && !!buttonFilter.options?.length && (
            <div className={styles.fieldsContainer}>
              <CustomParagraph as="b2" className={styles.fieldTitle}>
                {buttonFilter.name}
              </CustomParagraph>
              <div className={styles.chips}>
                {buttonFilter.options.map((field) => (
                  <FilterChip
                    key={field}
                    title={field}
                    type="square"
                    onClickFilter={() => onSelectSortFields({ categoryFilterId: buttonFilter.id, stringValue: field })}
                    isActive={!!selectedSortFields.find((item) => item.stringValue === field)}
                    className={styles.chipItem}
                  />
                ))}
              </div>

            </div>
          )}
          {!!rangeFilters.length && rangeFilters.map((range) => (
            <div key={range.id} className={styles.rangeFields}>
              <CustomParagraph as="b2" className={styles.fieldTitle}>
                {range.name}
              </CustomParagraph>
              <div className={styles.fields}>
                <CustomInput
                  id="rangeMin"
                  name="rangeMin"
                  theme="valueMoney"
                  placeholder={`от ${range.minValue}`}
                  type="number"
                  autoComplete="off"
                  min={range.minValue!}
                  max={String(range.maxValue!)}
                  value={selectedRangeFilters[range.id]?.minValue}
                  onChange={(e) => setSelectedRangeFilters({
                    ...selectedRangeFilters,
                    [range.id]: {
                      minValue: e.target.value,
                      maxValue: selectedRangeFilters[range.id]?.maxValue || ""
                    }
                  })}
                  className={styles.fieldInput}
                />
                <CustomInput
                  id="rangeMax"
                  name="rangeMax"
                  theme="valueMoney"
                  placeholder={`до ${range.maxValue}`}
                  type="number"
                  autoComplete="off"
                  min={range.minValue!}
                  max={String(range.maxValue!)}
                  value={selectedRangeFilters[range.id]?.maxValue}
                  onChange={(e) => setSelectedRangeFilters({
                    ...selectedRangeFilters,
                    [range.id]: {
                      maxValue: e.target.value,
                      minValue: selectedRangeFilters[range.id]?.minValue || ""
                    }
                  })}
                  className={styles.fieldInput}
                />
              </div>
            </div>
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
                onChange={(e) => setPriceMin(e.target.value)}
                className={styles.fieldInput}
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
                onChange={(e) => setPriceMax(e.target.value)}
                className={styles.fieldInput}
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
            Показать {dataCount} товаров
          </CustomButton>
        </div>
      </div>
    </div>
  )
}