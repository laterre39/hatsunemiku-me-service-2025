'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';
import { LanguageToggle, useSiteLanguage } from './LanguageToggle';

const navItems = [
  { href: '/about', ko: '소개', en: 'About' },
  { href: '/music', ko: '음악', en: 'Music' },
  { href: '/playlists', ko: '플레이리스트', en: 'Playlist' },
  { href: '/event', ko: '이벤트', en: 'Event' },
  { href: '/news', ko: '뉴스', en: 'News' },
  { href: '/gallery', ko: '갤러리', en: 'Gallery' },
];

export function Header() {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [language, setLanguage] = useSiteLanguage();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsMenuOpen(false);
  }, [pathname]);

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);

  const label = (item: (typeof navItems)[number]) =>
    language === 'en' ? item.en : item.ko;

  return (
    <header className="sticky top-0 z-50 border-b border-neutral-200 bg-white/95 shadow-[0_1px_0_rgba(57,197,187,.35)] backdrop-blur-md dark:border-[#2c2c2c] dark:bg-[#0f0f0f]/95">
      <div aria-hidden className="h-[3px] bg-[#39C5BB]" />
      <div
        className={`site-container grid grid-cols-[1fr_auto] items-center gap-2 transition-[height] duration-300 md:grid-cols-[1fr_auto_1fr] md:gap-4 ${
          isScrolled ? 'h-14' : 'h-16'
        }`}
      >
        {/* 로고 */}
        <Link
          href="/"
          className="justify-self-start whitespace-nowrap text-lg tracking-tight text-neutral-900 transition-opacity hover:opacity-80 dark:text-white sm:text-[22px]"
          aria-label="Hatsunemiku.me 홈"
        >
          <span className="font-extrabold">Hatsune</span>
          <span className="font-light">miku</span>
          <span className="font-extrabold text-[#39C5BB]">.me</span>
          <span aria-hidden className="ml-0.5 align-super text-[10px] font-bold text-[#39C5BB]">
            ♪
          </span>
        </Link>

        {/* 데스크톱 메뉴: 화면 정중앙 */}
        <nav aria-label="주 메뉴" className="hidden justify-self-center md:block">
          <ul className="flex items-center gap-1 lg:gap-2">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? 'page' : undefined}
                  className={`group relative whitespace-nowrap rounded-full px-3 py-2 text-[15px] font-semibold transition-colors hover:bg-[#e6f7f4] dark:hover:bg-white/10 lg:px-3.5 ${
                    isActive(item.href)
                      ? 'text-neutral-900 dark:text-white'
                      : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
                  }`}
                >
                  {label(item)}
                  <span
                    aria-hidden
                    className={`absolute inset-x-3 bottom-0.5 h-[3px] origin-left rounded-full bg-[#39C5BB] transition-transform duration-300 ${
                      isActive(item.href)
                        ? 'scale-x-100'
                        : 'scale-x-0 group-hover:scale-x-100'
                    }`}
                  />
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* 우측: 언어 + 다크 토글 (+ 모바일 햄버거) */}
        <div className="flex items-center gap-1 justify-self-end sm:gap-2">
          <LanguageToggle language={language} onChange={setLanguage} />
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setIsMenuOpen((prev) => !prev)}
            aria-label={isMenuOpen ? '메뉴 닫기' : '메뉴 열기'}
            aria-expanded={isMenuOpen}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-neutral-200 text-neutral-700 transition-colors hover:border-[#39C5BB] hover:text-[#0b6e66] dark:border-[#2c2c2c] dark:text-neutral-200 dark:hover:text-[#39C5BB] md:hidden"
          >
            {isMenuOpen ? (
              <X className="h-5 w-5" aria-hidden />
            ) : (
              <Menu className="h-5 w-5" aria-hidden />
            )}
          </button>
        </div>
      </div>

      {/* 모바일 메뉴 패널 (사이트 타이틀 중복 없음) */}
      {isMenuOpen && (
        <nav
          aria-label="모바일 메뉴"
          className="border-t border-neutral-100 dark:border-[#2c2c2c] md:hidden"
        >
          <ul className="divide-y divide-neutral-100 dark:divide-[#2c2c2c]">
            {[{ href: '/', ko: '홈', en: 'Home' }, ...navItems].map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? 'page' : undefined}
                  className={`flex items-center gap-2 px-4 py-3.5 text-[15px] font-semibold ${
                    isActive(item.href)
                      ? 'text-[#1f7a73] dark:text-[#39C5BB]'
                      : 'text-neutral-700 dark:text-neutral-200'
                  }`}
                >
                  {isActive(item.href) && (
                    <span className="h-2 w-2 rounded-full bg-[#39C5BB]" aria-hidden />
                  )}
                  {label(item)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
