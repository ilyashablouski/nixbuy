'use client';
import { useState } from 'react';

import styles from './PurchaseModal.module.scss';
import { CustomButton } from '@/components/CustomButton';

interface PurchaseModalProps {
  isOpen: boolean;
  onConfirm: (operatorCheck: boolean, insurance: boolean) => void;
  onClose: () => void;
}

export default function PurchaseModal({ isOpen, onConfirm, onClose }: PurchaseModalProps) {
  const [operatorCheck, setOperatorCheck] = useState(false);
  const [insurance, setInsurance] = useState(false);

  const handleConfirm = () => {
    onConfirm(operatorCheck, insurance);
    setOperatorCheck(false);
    setInsurance(false);
  };

  const handleClose = () => {
    onClose();
    setOperatorCheck(false);
    setInsurance(false);
  };

  if (!isOpen) return null;

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContent}>
        <h2>Выберите опции покупки</h2>
        {/* TODO: раскомментировать, как будет проверка оператором */}
        {/* <label>
          <input
            type="checkbox"
            checked={operatorCheck}
            onChange={(e) => setOperatorCheck(e.target.checked)}
          />
          Проверка оператором
        </label> */}
        <label>
          <input
            type="checkbox"
            checked={insurance}
            onChange={(e) => setInsurance(e.target.checked)}
          />
          Страховка
        </label>
        <div className={styles.modalButtons}>
          <CustomButton onClick={handleConfirm} theme="tertiary">
            Подтвердить
          </CustomButton>
          <CustomButton onClick={handleClose} theme="outline2">
            Отмена
          </CustomButton>
        </div>
      </div>
    </div>
  );
}