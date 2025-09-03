"use client";

import { FC, ReactNode, RefObject, useEffect } from "react";
import { createPortal } from "react-dom";

interface IProps {
  children: ReactNode;
  container?: RefObject<HTMLElement>;
}

export const Portal: FC<IProps> = ({ children, container }) => {
  useEffect(() => {
    // Сохраняем предыдущее значение overflow
    const previousOverflow = document.body.style.overflow;
    console.log('[PORTAL] Setting overflow: hidden', { previousOverflow });
    document.body.style.overflow = "hidden";

    return () => {
      // Восстанавливаем предыдущее значение или устанавливаем auto
      console.log('[PORTAL] Restoring overflow to auto');
      document.body.style.overflow = previousOverflow || "auto";
    };
  }, []);

  return createPortal(children, container?.current || document.body);
};
