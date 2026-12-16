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
      className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-[1.5px] border-transparent text-neutral-600 transition-colors before:absolute before:-inset-1 before:content-[''] hover:text-[var(--accent)] dark:border-transparent dark:text-neutral-300 lg:border-neutral-300 lg:hover:border-miku-400 dark:lg:border-[var(--line)] dark:lg:hover:border-miku-400"
    >
      {isDark ? (
        <Sun className="h-5 w-5" aria-hidden />
      ) : (
        <Moon className="h-5 w-5" aria-hidden />
      )}
    </button>
  );
}
