'use client';

import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

export const THEME_STORAGE_KEY = 'hatsunemiku-theme';

/**
 * 다크모드 토글. 초기값은 layout의 인라인 스크립트가
 * localStorage > 시스템 설정 순으로 <html class="dark">에 반영한다.
 */
export function ThemeToggle() {
  const [isDark, setIsDark] = useState<boolean | null>(null);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains('dark'));
  }, []);

  const toggle = () => {
    const next = !document.documentElement.classList.contains('dark');
    document.documentElement.classList.toggle('dark', next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next ? 'dark' : 'light');
    } catch {
      // 저장 실패 시에도 현재 세션 테마는 유지된다.
    }
    setIsDark(next);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? '라이트 모드로 전환' : '다크 모드로 전환'}
      aria-pressed={isDark ?? undefined}
      className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full before:absolute before:-inset-1 before:content-[''] border-[1.5px] border-neutral-300 text-neutral-600 transition-colors hover:border-[#39C5BB] hover:text-[#0b6e66] dark:border-[#3a3a3a] dark:text-neutral-300 dark:hover:border-[#39C5BB] dark:hover:text-[#39C5BB]"
    >
      {isDark ? (
        <Sun className="h-5 w-5" aria-hidden />
      ) : (
        <Moon className="h-5 w-5" aria-hidden />
      )}
    </button>
  );
}
