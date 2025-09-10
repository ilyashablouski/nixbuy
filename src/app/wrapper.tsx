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
      const docEl = document.documentElement;
      const vv = window.visualViewport;
      const height = vv ? vv.height : window.innerHeight;
      const vh = height * 0.01;
      docEl.style.setProperty('--app-vh', `${vh}px`);

      // Visual viewport top offset (e.g., when browser UI collapses/expands)
      const vvTop = vv ? vv.offsetTop : 0;
      docEl.style.setProperty('--vv-top', `${vvTop}px`);

      // Detect keyboard visibility and expose its gap
      if (vv) {
        const gapRaw = window.innerHeight - vv.height - vvTop;
        const gap = Math.max(gapRaw, 0);
        docEl.style.setProperty('--keyboard-gap', `${gap}px`);
        if (gap > 0) {
          document.body.classList.add('keyboard-open');
        } else {
          document.body.classList.remove('keyboard-open');
        }
      }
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