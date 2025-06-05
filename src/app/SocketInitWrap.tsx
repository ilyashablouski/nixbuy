"use client"

import { useChatsInit } from "@/hooks/chat";
import { useNotificationsInit } from "@/hooks/useNotificationsInit";

interface IProps {
  children: React.ReactNode;
}

export const SocketInitWrap = ({ children }: IProps) => {
  useNotificationsInit();
  useChatsInit();

  return (
    <>
      {children}
    </>
  )
}