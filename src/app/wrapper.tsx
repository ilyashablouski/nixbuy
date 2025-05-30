"use client"
import useSocketInit from "@/hooks/useSocketInit";

interface IProps {
  children: React.ReactNode;
}

export const Wrapper = ({ children }: IProps) => {
  useSocketInit();

  return (
    <>
      {children}
    </>
  )
}