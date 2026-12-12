'use client';

import Link from 'next/link';
import { Coffee } from 'lucide-react';
import { useEffect, useState } from 'react';

/**
 * 플로팅 커피 버튼 — 사이트 티켓 컨셉(솔리드 민트 + 잉크 테두리 + 오프셋 그림자).
 * 너비 확장 애니메이션 없이 고정 알약이라 레이아웃을 흔들지 않는다.
 */
export function BuyMeACoffee() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsVisible(window.scrollY > 600);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <Link
      href="https://www.buymeacoffee.com/mikumiku"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="개발자에게 커피 사주기"
      aria-hidden={!isVisible}
      tabIndex={isVisible ? undefined : -1}
      className={`group fixed left-4 z-40 hidden sm:flex h-11 items-center gap-2.5 rounded-full border-[1.5px] border-[#111] bg-[#39C5BB] pl-1.5 pr-4 text-[#04211e] shadow-[4px_4px_0_rgba(17,17,17,.9)] transition-[transform,box-shadow,opacity] duration-300 hover:-translate-y-0.5 hover:shadow-[5px_6px_0_rgba(17,17,17,.9)] active:translate-y-0 active:shadow-[2px_2px_0_rgba(17,17,17,.9)] dark:border-[#f1f1f1] dark:bg-[#177e75] dark:text-[#eafffb] dark:shadow-[4px_4px_0_rgba(57,197,187,.55)] dark:hover:shadow-[5px_6px_0_rgba(57,197,187,.55)] sm:left-5 ${
        isVisible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0'
      }`}
      style={{ bottom: 'calc(1.25rem + env(safe-area-inset-bottom))' }}
    >
      <span className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-[1.5px] border-[#111] bg-white text-[#111] dark:border-[#f1f1f1]">
        <Coffee className="h-4.5 w-4.5" aria-hidden />
        <span aria-hidden className="absolute -right-1 -top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#FF7BAC] text-[8px] font-black text-[#2b0a18] ring-1 ring-[#111]/20">
          ♪
        </span>
      </span>
      <span className="whitespace-nowrap text-[13px] font-extrabold leading-none tracking-tight">
        개발자에게 커피 사주기
      </span>
    </Link>
  );
}
