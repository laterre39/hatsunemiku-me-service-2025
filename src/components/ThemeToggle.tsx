'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { EASE_OUT } from './motion';
import { Moon, Sun } from 'lucide-react';

export const THEME_STORAGE_KEY = 'vocaloid-theme';

// 서버(layout)가 읽어 SSR 테마를 맞추는 쿠키. 이름은 localStorage 키와 동일, 1년 유지.
const THEME_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

function saveThemeCookie(next: boolean) {
  document.cookie = `${THEME_STORAGE_KEY}=${next ? 'dark' : 'light'}; path=/; max-age=${THEME_COOKIE_MAX_AGE}; samesite=lax`;
}

// globals.css의 --bg와 같은 값. 인라인으로 칠해 CSS 로드 전 흰 화면 깜빡임을 막는다.
const THEME_BACKGROUND = { dark: '#0f0f0f', light: '#ffffff' } as const;

function applyTheme(next: boolean) {
  document.documentElement.classList.toggle('dark', next);
  document.documentElement.style.colorScheme = next ? 'dark' : 'light';
  document.documentElement.style.backgroundColor = next
    ? THEME_BACKGROUND.dark
    : THEME_BACKGROUND.light;
}

/**
 * 다크모드 토글. 초기값은 layout의 인라인 스크립트가
 * localStorage > 시스템 설정 순으로 <html class="dark">에 반영한다.
 */
export function ThemeToggle() {
  const [isDark, setIsDark] = useState<boolean | null>(null);
  // 첫 테마 확정(마운트) 때는 아이콘 전환 애니메이션을 돌리지 않는다.
  const themeResolvedRef = useRef(false);
  useEffect(() => {
    if (isDark !== null) themeResolvedRef.current = true;
  }, [isDark]);

  useEffect(() => {
    // 새로고침 시 hydration이 인라인 스크립트가 붙인 dark 클래스를
    // 지우는 경우가 있어, 저장된 테마를 마운트 후 다시 적용한다.
    // 다른 탭에서 바꾼 테마(storage)와 뒤로가기 복원(pageshow)도 맞춘다.
    const applyStoredTheme = () => {
      let stored: string | null = null;
      try {
        stored = localStorage.getItem(THEME_STORAGE_KEY);
      } catch {
        // 저장소 접근 불가 시 현재 세션 테마를 건드리지 않는다.
        setIsDark(document.documentElement.classList.contains('dark'));
        return;
      }
      const next =
        stored === 'dark' ||
        (stored !== 'light' &&
          window.matchMedia('(prefers-color-scheme: dark)').matches);
      applyTheme(next);
      // 저장된 선택이 있으면 쿠키에도 맞춰 다음 접속 SSR 테마를 일치시킨다.
      // 선택이 없을 때(기기 설정 따름)는 쿠키를 쓰지 않아 기기 변경을 계속 따른다.
      if (stored === 'dark' || stored === 'light') saveThemeCookie(next);
      setIsDark(next);
    };
    applyStoredTheme();
    const onStorage = (event: StorageEvent) => {
      if (event.key === THEME_STORAGE_KEY) applyStoredTheme();
    };
    window.addEventListener('storage', onStorage);
    window.addEventListener('pageshow', applyStoredTheme);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('pageshow', applyStoredTheme);
    };
  }, []);

  const toggle = () => {
    const next = !document.documentElement.classList.contains('dark');
    applyTheme(next);
    saveThemeCookie(next);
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
      <AnimatePresence initial={false}>
        <motion.span
          key={isDark ? 'sun' : 'moon'}
          className="absolute inset-0 flex items-center justify-center"
          initial={
            themeResolvedRef.current
              ? { opacity: 0, rotate: -90, scale: 0.6 }
              : false
          }
          animate={{ opacity: 1, rotate: 0, scale: 1 }}
          exit={{ opacity: 0, rotate: 90, scale: 0.6 }}
          transition={{ duration: 0.25, ease: EASE_OUT }}
        >
          {isDark ? (
            <Sun className="h-5 w-5" aria-hidden />
          ) : (
            <Moon className="h-5 w-5" aria-hidden />
          )}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}
