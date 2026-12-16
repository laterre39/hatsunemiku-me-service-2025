"use client";

import { useEffect, useState } from 'react';
import { ChevronUp } from 'lucide-react';

export function ScrollToTopButton() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsVisible(window.scrollY > 600);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  };

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label="맨 위로 이동"
      aria-hidden={!isVisible}
      tabIndex={isVisible ? undefined : -1}
      className={`fixed right-4 z-40 flex h-11 w-11 items-center justify-center rounded-full border-[1.5px] border-neutral-300 bg-white/90 text-miku-600 shadow-lg backdrop-blur-md transition-all duration-300 hover:border-miku-400 dark:border-[#3a3a3a] dark:bg-[#1c1c1c]/90 dark:text-miku-400 sm:right-5 ${
        isVisible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0'
      }`}
      style={{ bottom: 'calc(1rem + env(safe-area-inset-bottom))' }}
    >
      <ChevronUp className="h-6 w-6" aria-hidden />
    </button>
  );
}
