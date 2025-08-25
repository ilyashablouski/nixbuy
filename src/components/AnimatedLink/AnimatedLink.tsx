'use client';

import { useRouter } from 'next/navigation';
import { MouseEventHandler, ReactNode } from 'react';

interface AnimatedLinkProps {
  href: string;
  children: ReactNode;
  className?: string;
  onClick?: MouseEventHandler<HTMLDivElement>;
}

export const AnimatedLink = ({ href, children, className, onClick }: AnimatedLinkProps) => {
  const router = useRouter();

  const handleClick: MouseEventHandler<HTMLDivElement> = (event) => {
    event.preventDefault();
    
    // Вызываем пользовательский обработчик если есть
    if (onClick) {
      onClick(event);
    }

    // Проверяем поддержку View Transitions API
    if ('startViewTransition' in document) {
      (document as any).startViewTransition(() => {
        router.push(href);
      });
    } else {
      // Fallback для браузеров без поддержки
      router.push(href);
    }
  };

  return (
    <div 
      className={className}
      onClick={handleClick}
      style={{ cursor: 'pointer' }}
    >
      {children}
    </div>
  );
};