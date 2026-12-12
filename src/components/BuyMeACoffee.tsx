'use client';

import Link from 'next/link';
import { Coffee } from 'lucide-react';
import { useEffect, useState } from 'react';

export function BuyMeACoffee() {
  const [isInitiallyExpanded, setIsInitiallyExpanded] = useState(true);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsInitiallyExpanded(false), 10000);
    const handleScroll = () => setIsVisible(window.scrollY > 600);

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return (
    <Link
      href="https://www.buymeacoffee.com/mikumiku"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="개발자에게 커피 사주기"
      aria-hidden={!isVisible}
      tabIndex={isVisible ? undefined : -1}
      className={`group fixed left-4 sm:left-5 z-40 hidden h-12 items-center justify-start gap-2 overflow-hidden rounded-full bg-miku-400 px-3.5 text-neutral-900 shadow-[0_16px_40px_-16px_rgb(57_197_187/0.8)] transition-all duration-500 hover:w-48 sm:flex ${
        isInitiallyExpanded ? 'w-48' : 'w-12'
      } ${isVisible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0'}`}
      style={{ bottom: 'calc(1.25rem + env(safe-area-inset-bottom))' }}
    >
      <Coffee className="h-6 w-6 shrink-0" aria-hidden />
      <span
        className={`whitespace-nowrap text-sm leading-tight transition-opacity duration-300 ${
          isInitiallyExpanded ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
        }`}
      >
        <span className="font-bold">개발자</span> 커피 사주기
        <br />
        <span className="font-bold">미쿠</span>도 <span className="font-bold">좋아해요</span>
      </span>
    </Link>
  );
}
