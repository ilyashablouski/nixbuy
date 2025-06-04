"use client"
import { createContext } from "react";
import { Socket } from "socket.io-client";

import { SocketInitWrap } from "./SocketInitWrap";
import useSocketInit from "@/hooks/useSocketInit";

interface IProps {
  children: React.ReactNode;
}

export const SocketContext = createContext<Socket | null>(null);

export const Wrapper = ({ children }: IProps) => {
  const { socketObj } = useSocketInit();

  return (
    <SocketContext.Provider value={socketObj}>
      <SocketInitWrap>
        {children}
      </SocketInitWrap>
    </SocketContext.Provider>
  )
}