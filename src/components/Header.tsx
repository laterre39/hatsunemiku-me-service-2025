'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { EASE_OUT } from './motion';
import { ThemeToggle } from './ThemeToggle';
import { LogoMark } from './LogoMark';
import { LanguageToggle, useSiteLanguage } from './LanguageToggle';

const navItems = [
  { href: '/about', ko: '소개', en: 'About' },
  { href: '/music', ko: '음악', en: 'Music' },
  { href: '/playlists', ko: '플레이리스트', en: 'Playlist' },
  { href: '/albums', ko: '앨범', en: 'Albums' },
  { href: '/event', ko: '이벤트', en: 'Event' },
  { href: '/news', ko: '뉴스', en: 'News' },
  { href: '/gallery', ko: '갤러리', en: 'Gallery' },
];

export function Header() {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  // 클릭 즉시 활성 밑줄을 옮기기 위한 낙관적 경로.
  // usePathname은 RSC 응답이 도착해야 바뀌어 밑줄이 한 단계 늦게 보였다.
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const [language, setLanguage] = useSiteLanguage();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsMenuOpen(false);
    setPendingHref(null);
  }, [pathname]);

  // 모바일 메뉴 Esc 닫기
  useEffect(() => {
    if (!isMenuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsMenuOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMenuOpen]);

  const activePath = pendingHref ?? pathname;
  const isActive = (href: string) =>
    href === '/' ? activePath === '/' : activePath === href || activePath.startsWith(`${href}/`);

  const label = (item: (typeof navItems)[number]) =>
    language === 'en' ? item.en : item.ko;

  return (
    <header className="sticky top-0 z-50 border-b border-neutral-300 bg-[var(--bg)]/95 backdrop-blur-md dark:border-[var(--line)]">
      <div
        className={`site-container grid grid-cols-[1fr_auto] items-center gap-2 transition-[height] duration-300 lg:grid-cols-[1fr_auto_1fr] lg:gap-4 ${
          isScrolled ? 'h-14' : 'h-16'
        }`}
      >
        {/* 로고 */}
        <Link
          href="/"
          onClick={() => setPendingHref('/')}
          className="flex min-w-0 items-center gap-2.5 justify-self-start whitespace-nowrap text-lg tracking-tight text-neutral-900 transition-opacity hover:opacity-80 dark:text-white sm:text-[22px]"
          aria-label="Vocaloid.me 홈"
        >
          <LogoMark className="h-8 w-8 shrink-0" />
          <span className="hidden min-[400px]:inline"><span className="font-extrabold">Vocaloid</span>
          <span className="font-extrabold text-miku-400">.me</span>
          </span>
        </Link>

        {/* 데스크톱 메뉴: 화면 정중앙 */}
        <nav aria-label="주 메뉴" className="hidden justify-self-center lg:block">
          <ul className="flex items-center gap-1 lg:gap-2">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setPendingHref(item.href)}
                  aria-current={isActive(item.href) ? 'page' : undefined}
                  className={`group relative whitespace-nowrap rounded-full px-3 py-2 text-[15px] font-semibold transition-colors hover:bg-[var(--nav-hover)] lg:px-3.5 ${
                    isActive(item.href)
                      ? 'text-neutral-900 dark:text-white'
                      : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
                  }`}
                >
                  {label(item)}
                  {isActive(item.href) ? (
                    <motion.span
                      aria-hidden
                      layoutId="header-nav-underline"
                      transition={{ duration: 0.32, ease: EASE_OUT }}
                      className="absolute inset-x-3 bottom-0.5 h-[3px] rounded-full bg-miku-400"
                    />
                  ) : (
                    <span
                      aria-hidden
                      className="absolute inset-x-3 bottom-0.5 h-[3px] origin-left scale-x-0 rounded-full bg-miku-400 transition-transform duration-300 group-hover:scale-x-100"
                    />
                  )}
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
            className="flex h-11 w-11 items-center justify-center rounded-full border-[1.5px] border-neutral-300 text-neutral-700 transition-colors hover:border-miku-400 hover:text-[var(--accent)] dark:border-[var(--line)] dark:text-neutral-200 lg:hidden"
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
      <AnimatePresence initial={false}>
      {isMenuOpen && (
        <motion.nav
          key="mobile-menu"
          aria-label="모바일 메뉴"
          className="overflow-hidden border-t border-neutral-200 dark:border-[var(--line)] lg:hidden"
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.28, ease: EASE_OUT }}
        >
          <motion.ul
            className="divide-y divide-neutral-200 dark:divide-[var(--line)]"
            initial="hidden"
            animate="visible"
            variants={{
              visible: { transition: { staggerChildren: 0.025 } },
            }}
          >
            {[{ href: '/', ko: '홈', en: 'Home' }, ...navItems].map((item) => (
              <motion.li
                key={item.href}
                variants={{
                  hidden: { opacity: 0, y: 6 },
                  visible: { opacity: 1, y: 0 },
                }}
                transition={{ duration: 0.22, ease: EASE_OUT }}
              >
                <Link
                  href={item.href}
                  onClick={() => setPendingHref(item.href)}
                  aria-current={isActive(item.href) ? 'page' : undefined}
                  className={`flex items-center gap-2 px-4 py-3.5 text-[15px] font-semibold ${
                    isActive(item.href)
                      ? 'text-miku-600 dark:text-miku-400'
                      : 'text-neutral-700 dark:text-neutral-200'
                  }`}
                >
                  {isActive(item.href) && (
                    <span className="h-2 w-2 rounded-full bg-miku-400" aria-hidden />
                  )}
                  {label(item)}
                </Link>
              </motion.li>
            ))}
          </motion.ul>
        </motion.nav>
      )}
      </AnimatePresence>
    </header>
  );
}
