import Link from "next/link";
import { useEffect, useState } from "react";
import { Rating as RatingComponent } from 'react-simple-star-rating'

import styles from "./ReviewModal.module.scss";
import { CustomParagraph } from "../CustomParagraph";
import { CustomTextarea } from "../CustomTextarea";
import { getAnnouncementInfo } from "@/api/announcement/announcement";
import { CustomButton } from "@/components/CustomButton";
import { CustomTitle } from "@/components/CustomTitle";
import useWindowWidth from "@/hooks/useWindowWidth";

import CloseIcon from "@/assets/icons/CloseIcon.svg";
import LogoIcon from "@/assets/icons/LogoIcon.svg";

interface IProps {
  onClose: () => void;
  productId: number;
}

export const ReviewModal = ({
  onClose,
  productId,
}: IProps) => {

  const windowWidth = useWindowWidth();
  const [productTitle, setProductTitle] = useState<string | null>(null);
  const [reviewDescription, setReviewDescription] = useState<string>("");
  const [rating, setRating] = useState(0)

  useEffect(() => {
    const getProduct = async () => {
      try {
        const { data } = await getAnnouncementInfo(`${productId}`);
        setProductTitle(data.data.title);
      } catch (e) {
        console.error(e)
      }
    }

    getProduct();
  }, []);

  const handleRating = (rate: number) => {
    setRating(rate)
  }

  const handleLeaveReview = () => {
    console.log(rating, reviewDescription)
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
          Отзыв на товар &quot;{productTitle && productTitle}&quot;
        </CustomTitle>
        <div className={styles.priceFields}>
          <div>
            <CustomParagraph as="b2" className={styles.fieldTitle}>
              Оцените товар
            </CustomParagraph>
            <div>
              <RatingComponent
                onClick={handleRating}
              />
            </div>
          </div>
          <div className={styles.formField}>
            <CustomParagraph as="b2" className={styles.fieldTitle}>
              Расскажите, как прошла покупка
            </CustomParagraph>
            <CustomTextarea
              id="description"
              name="description"
              placeholder="Описание"
              value={reviewDescription}
              onChange={(e) => setReviewDescription(e.target.value)}
              className={styles.fieldTextarea}
            />
          </div>
        </div>
        <div className={styles.modalFooter}>
          <CustomButton
            type="reset"
            theme="outline2"
            className={styles.submitBtn}
            onClick={onClose}
          >
            Отмена
          </CustomButton>
          <CustomButton
            type="button"
            theme="tertiary"
            className={styles.applyBtn}
            onClick={handleLeaveReview}
            isDisabled={!rating}
          >
            Оставить отзыв
          </CustomButton>
        </div>
      </div>
    </div>
  )
}