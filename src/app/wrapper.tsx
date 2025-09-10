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

  useEffect(() => {
    // Keep dynamic viewport height CSS variable in sync with visual viewport
    const updateVhVar = () => {
      const height = window.visualViewport ? window.visualViewport.height : window.innerHeight;
      const vh = height * 0.01;
      document.documentElement.style.setProperty('--app-vh', `${vh}px`);
    };

    updateVhVar();
    window.addEventListener('resize', updateVhVar);
    window.addEventListener('orientationchange', updateVhVar);
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', updateVhVar);
      window.visualViewport.addEventListener('scroll', updateVhVar);
    }

    return () => {
      window.removeEventListener('resize', updateVhVar);
      window.removeEventListener('orientationchange', updateVhVar);
      if (window.visualViewport) {
        window.visualViewport.removeEventListener('resize', updateVhVar);
        window.visualViewport.removeEventListener('scroll', updateVhVar);
      }
    };
  }, []);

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