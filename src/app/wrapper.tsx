"use client"
import { createContext, useEffect } from "react";
import { Socket } from "socket.io-client";

import { SocketInitWrap } from "./SocketInitWrap";
import WithPaymentModalProxy from "@/components/Payment/components/WithPaymentModalProxy";
import useSocketInit from "@/hooks/useSocketInit";
import { useAppDispatch } from "@/store/hooks/hooks";
import { fetchPlatformConstants } from "@/store/slices/platform/platform";

interface IProps {
  children: React.ReactNode;
}

export const SocketContext = createContext<Socket | null>(null);

export const Wrapper = ({ children }: IProps) => {
  const { socketObj } = useSocketInit();
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(fetchPlatformConstants());
  }, [dispatch]);

  return (
    <SocketContext.Provider value={socketObj}>
      <SocketInitWrap>
        <WithPaymentModalProxy>
          {children}
        </WithPaymentModalProxy>
      </SocketInitWrap>
    </SocketContext.Provider>
  )
}