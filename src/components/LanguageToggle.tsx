'use client';

import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { EASE_OUT } from './motion';

export type SiteLanguage = 'ko' | 'en';

export const LANGUAGE_STORAGE_KEY = 'vocaloid-language';

/** 헤더 메뉴 언어 토글. 본문 i18n은 범위 외이며 메뉴 표기만 전환한다. */
export function LanguageToggle({
  language,
  onChange,
  className = '',
}: {
  language: SiteLanguage;
  onChange: (language: SiteLanguage) => void;
  className?: string;
}) {
  return (
    <div
      role="group"
      aria-label="메뉴 언어 / Menu language"
      className={`flex shrink-0 items-center rounded-full border-[1.5px] border-transparent p-0.5 dark:border-transparent lg:border-neutral-300 dark:lg:border-[var(--line)] ${className}`}
    >
      {(['ko', 'en'] as const).map((value) => (
        <button
          key={value}
          type="button"
          onClick={() => onChange(value)}
          aria-pressed={language === value}
          className={`relative rounded-full px-2.5 py-1.5 text-[11px] font-extrabold tracking-wide transition-colors before:absolute before:inset-x-0 before:-inset-y-2 before:content-[''] sm:px-3 ${
            language === value
              ? 'text-miku-ink'
              : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
          }`}
        >
          {language === value && (
            <motion.span
              aria-hidden
              layoutId="language-toggle-pill"
              transition={{ duration: 0.28, ease: EASE_OUT }}
              className="absolute inset-0 rounded-full bg-miku-400"
            />
          )}
          <span className="relative">{value.toUpperCase()}</span>
        </button>
      ))}
    </div>
  );
}

/** localStorage에 저장된 메뉴 언어를 읽고 변경 시 저장한다. 기본값은 한국어. */
export function useSiteLanguage(): [SiteLanguage, (language: SiteLanguage) => void] {
  const [language, setLanguage] = useState<SiteLanguage>('ko');

  useEffect(() => {
    try {
      const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY);
      if (saved === 'en' || saved === 'ko') setLanguage(saved);
    } catch {
      // 저장소 접근 실패 시 한국어 기본값을 유지한다.
    }
  }, []);

  const changeLanguage = (next: SiteLanguage) => {
    setLanguage(next);
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, next);
    } catch {
      // 저장 실패 시에도 현재 세션 표기는 유지된다.
    }
  };

  return [language, changeLanguage];
}
