import Link from "next/link";
import { useState } from "react";

import styles from "./FilterModal.module.scss";
import { IChip } from "../../constants";
import { CustomButton } from "@/components/CustomButton";
import { CustomInput } from "@/components/CustomInput";
import { CustomParagraph } from "@/components/CustomParagraph";
import { CustomTitle } from "@/components/CustomTitle";
import { FilterChip } from "@/components/FilterChip";
import useWindowWidth from "@/hooks/useWindowWidth";

import CloseIcon from "@/assets/icons/CloseIcon.svg";
import LogoIcon from "@/assets/icons/LogoIcon.svg";

interface IProps {
  onClose: () => void;
  filterName: string;
  sortFields: IChip[] | [];
  selectedSortFields: IChip[] | [];
  onSelectSortFields: (chip: IChip | null) => void;
}

export const FilterModal = ({
  onClose,
  filterName,
  sortFields,
  selectedSortFields,
  onSelectSortFields,
}: IProps) => {
  const [priceMin, setPriceMin] = useState<string>("");
  const [priceMax, setPriceMax] = useState<string>("");

  const windowWidth = useWindowWidth();

  const handleApply = () => {
    onClose();
  }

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
          <div>
            <CustomParagraph as="b2" className={styles.fieldTitle}>
              Количество
            </CustomParagraph>
            <div className={styles.chips}>
              {sortFields.map((chip) => (
                <FilterChip
                  key={chip.id}
                  title={chip.title}
                  type="square"
                  onClickFilter={() => onSelectSortFields(chip)}
                  isActive={!!selectedSortFields.find((field) => field.id === chip.id)}
                  className={styles.chipItem}
                />
              ))}
            </div>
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
            onClick={handleApply}
          >
            Показать 250 товаров
          </CustomButton>
        </div>
      </div>
    </div>
  )
}