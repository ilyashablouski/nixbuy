import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import styles from "./FilterModal.module.scss";
import { getAnnouncements } from "@/api/announcement/announcement";
import { IAnnouncementsParams, ICustomField, ICustomFieldOption } from "@/app/create-announcement/types";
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
  selectedSortFields: ICustomFieldOption[] | [];
  onSelectSortFields: (option: ICustomFieldOption | null) => void;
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
    const handleApply = () => {
      const categoryIds = [String(categoryId)];
      const customFields = selectedSortFields.map(({ id }) => String(id));
      const valueFrom = Number(priceMin);
      const valueTo = Number(priceMax);

      const params = {
        filterId,
        categoryIds,
        customFields,
        valueFrom,
        valueTo,
      }

      dispatch(setFilterParams(params));
      filterAnnouncements(params);
    }

    debounce(handleApply, 500)();
  }, [priceMax, priceMin, selectedSortFields]);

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
        <div className={styles.priceFields}>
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
        {!!sortFields.length && (
          <div className={styles.fieldsContainer}>
            {sortFields.map((field) => (
              <div key={field.id}>
                <CustomParagraph as="b2" className={styles.fieldTitle}>
                  {field.label}
                </CustomParagraph>
                <div className={styles.chips}>
                  {!!field.options?.length && field.options.map((option) => (
                    <FilterChip
                      key={option.id}
                      title={option.label}
                      type="square"
                      onClickFilter={() => onSelectSortFields(option)}
                      isActive={!!selectedSortFields.find((field) => field.id === option.id)}
                      className={styles.chipItem}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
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