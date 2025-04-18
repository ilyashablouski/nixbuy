import Link from "next/link";

import styles from "./FilterModal.module.scss";
import { CustomButton } from "@/components/CustomButton";
import { CustomTitle } from "@/components/CustomTitle";
import useWindowWidth from "@/hooks/useWindowWidth";

import CloseIcon from "@/assets/icons/CloseIcon.svg";
import LogoIcon from "@/assets/icons/LogoIcon.svg";

interface IProps {
  onClose: () => void;
}

export const FilterModal = ({ onClose }: IProps) => {
  const windowWidth = useWindowWidth();

  const handleApply = () => {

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
          Гемы
        </CustomTitle>
        <div className={styles.modalFooter}>
          <CustomButton
            type="button"
            theme="primary"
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