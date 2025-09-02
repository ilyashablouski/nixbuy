"use client"

import { useChatSocketHandlers } from "@/hooks/chat";
import { useNotificationsInit } from "@/hooks/useNotificationsInit";

interface IProps {
  children: React.ReactNode;
}

export const SocketInitWrap = ({ children }: IProps) => {
  useNotificationsInit();
  useChatSocketHandlers();

  return (
    <>
      {children}
    </>
  )
}