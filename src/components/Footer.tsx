'use client';

import React, { useEffect, useState } from 'react';
import { ArrowRight, Coffee, Send, X } from 'lucide-react';
import { LinkedSiteCard } from './LinkedSiteCard';
import { LogoMark } from './LogoMark';
import { BirthdayListItem, type VocaloidBirthday } from './BirthdayListItem';
import type { VocaBirthday } from '@/services/birthdayService';
import type { VocaSite } from '@/services/siteService';

interface FooterProps {
  birthdays: VocaBirthday[];
  sites: VocaSite[];
}

/** 작은 네기(파) 아이콘 */
function NegiIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      className={className}
      aria-hidden
    >
      <path d="M12 21v-8" />
      <path d="M12 13c0-4 2-8 6-10-0.5 4.5-2.5 8-6 10Z" />
      <path d="M12 13c0-4-2-8-6-10 0.5 4.5 2.5 8 6 10Z" />
    </svg>
  );
}

function FooterModal({
  title,
  eyebrow,
  onClose,
  flushTop = false,
  children,
}: {
  title: string;
  eyebrow: string;
  onClose: () => void;
  /** sticky 섹션 헤더가 스크롤 영역 맨 위에 붙어야 할 때 본문 상단 패딩을 없앤다 */
  flushTop?: boolean;
  children: React.ReactNode;
}) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 sm:items-center sm:p-4" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}
        className="flex max-h-[min(34rem,82dvh)] w-full max-w-md flex-col overflow-hidden rounded-t-[18px] border-[1.5px] border-[#111] bg-[#fffef9] text-[#111] shadow-[8px_10px_0_rgba(57,197,187,.25),13px_15px_0_rgba(255,123,172,.15)] dark:border-[#f1f1f1] dark:bg-[#1e2120] dark:text-[#f1f1f1] sm:rounded-[18px]"
        style={{ backgroundImage: 'repeating-linear-gradient(0deg,transparent 0 27px,rgba(127,127,127,.06) 27px 28px)' }}>
        <div className="shrink-0 border-b-2 border-dashed border-[#bfe6e1] bg-[#39C5BB] px-6 py-5 text-[#04211e] dark:border-[#2c4a46] dark:bg-[#177e75] dark:text-[#eafffb]">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[11px] font-black tracking-[.22em] opacity-70">{eyebrow}</p>
              <h3 className="mt-1.5 text-xl font-black tracking-tight">{title}</h3>
              <p aria-hidden className="mt-2.5 flex gap-1.5">
                {['#39C5BB','#FF7BAC','#F5C518','#4A90D9','#D64541'].map((c) => (
                  <span key={c} className="h-2 w-2 rounded-full ring-1 ring-black/10 dark:ring-white/30" style={{ backgroundColor: c }} />
                ))}
              </p>
            </div>
            <button type="button" onClick={onClose} aria-label="닫기"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-[1.5px] border-[#111] bg-white/70 transition hover:bg-[#39C5BB] hover:text-[#04211e] dark:border-[#f1f1f1] dark:bg-black/20">
              <X className="h-5 w-5" aria-hidden />
            </button>
          </div>
        </div>
        <div className="relative flex min-h-0 flex-col">
          <div className={`min-h-0 overflow-y-auto overscroll-contain px-6 ${flushTop ? 'pb-4' : 'py-4'} [scrollbar-width:thin] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[#39C5BB] [&::-webkit-scrollbar-track]:bg-transparent`}>{children}</div>
          {/* 스크롤 가능 힌트: 하단 페이드 (본문 배경색으로 녹임) */}
          <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-[#fffef9] to-transparent dark:from-[#1e2120]" />
        </div>
      </div>
    </div>
  );
}

export function Footer({ birthdays, sites }: FooterProps) {
  const [isBirthdayModalOpen, setIsBirthdayModalOpen] = useState(false);
  const [isLinkedSitesModalOpen, setIsLinkedSitesModalOpen] = useState(false);

  const kstDateString = new Date().toLocaleDateString('en-CA', {
    timeZone: 'Asia/Seoul',
  });
  const today = new Date(`${kstDateString}T00:00:00Z`);
  const currentYear = today.getUTCFullYear();

  const sortedBirthdays: VocaloidBirthday[] = birthdays
    .map((vocaloid) => {
      const birthDate = new Date(vocaloid.date);
      const month = birthDate.getMonth() + 1;
      const day = birthDate.getDate();
      const year = birthDate.getFullYear();

      const birthdayThisYear = new Date(Date.UTC(currentYear, month - 1, day));
      const diffDays = Math.round(
        (birthdayThisYear.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
      );

      let isHighlight = false;
      let sortKey: number;
      let dDayText = '';

      if (diffDays === 0) {
        isHighlight = true;
        sortKey = -Infinity;
      } else {
        let upcomingDDay = diffDays;
        if (diffDays < 0) {
          const birthdayNextYear = new Date(
            Date.UTC(currentYear + 1, month - 1, day),
          );
          upcomingDDay = Math.round(
            (birthdayNextYear.getTime() - today.getTime()) /
              (1000 * 60 * 60 * 24),
          );
        }
        dDayText = `D-${upcomingDDay}`;
        sortKey = upcomingDDay;
      }

      return {
        name: vocaloid.name,
        month,
        day,
        year,
        color: vocaloid.color,
        dDayText,
        isHighlight,
        sortKey,
        anniversary: currentYear - year,
      };
    })
    .toSorted((a, b) => a.sortKey - b.sortKey);

  const sitesForFooter = sites.filter((site) => site.show);

  // 전체보기 모달용: 달력 순 월별 그룹
  const birthdaysByMonth = Array.from({ length: 12 }, (_, i) => ({
    month: i + 1,
    items: sortedBirthdays
      .filter((v) => v.month === i + 1)
      .toSorted((a, b) => a.day - b.day),
  })).filter((group) => group.items.length > 0);

  const columnTitleClass =
    'border-b border-[#e4e8e8] pb-2.5 text-sm font-extrabold text-[#111] dark:border-[#2c2c2c] dark:text-[#f1f1f1]';
  const moreButtonClass =
    'mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-neutral-600 transition-colors hover:text-miku-600 dark:text-neutral-300 dark:hover:text-miku-400';

  return (
    <footer className="border-t-2 border-[#111] bg-white dark:border-[#f1f1f1] dark:bg-[#0f0f0f]">
      <div className="site-container">
        <div className="grid grid-cols-1 items-start gap-8 py-6 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1fr)] md:gap-10 md:py-8">
          {/* 소개 */}
          <div>
            <h3 className="flex items-center gap-2.5 text-lg leading-none tracking-tight text-[#111] dark:text-[#f1f1f1]">
              <LogoMark className="h-8 w-8 shrink-0" />
              <span>
              <span className="font-[850]">Hatsune</span>
              <span className="font-[460]">miku</span>
              <span className="relative font-[850] text-[#39C5BB]">.<span aria-hidden className="absolute -top-[.66em] left-1/2 -translate-x-1/2 rotate-[8deg] text-[.4em] font-extrabold text-[#0b6e66] dark:text-[#39C5BB]">♪</span></span>
              <span className="font-[850] tracking-tight text-[#0b6e66] dark:text-[#39C5BB]">me</span></span>
            </h3>
            <p className="mt-3.5 text-sm leading-[1.75] text-[#333] [word-break:keep-all] dark:text-[#e5e5e5]">
              Created by MIKUMIKU. 하츠네 미쿠를 향한 팬심을 담아 한줄 한줄 정성스럽게 개발했습니다. 문의·건의사항·편집자 지원 환영합니다.
            </p>
            <p className="mt-2 font-bold text-[#0b6e66] dark:text-[#39C5BB]">
              <span className="tracking-wide text-[#111] dark:text-[#f1f1f1]">39AREA</span> · 미쿠미쿠하게 해줄게 ♪
              <NegiIcon className="ml-1 inline h-[15px] w-[15px] rotate-[14deg] align-[-2px]" />
            </p>
            <div className="mt-[1.125rem] flex flex-wrap gap-2.5">
              <a
                href="mailto:contact@hatsunemiku.me"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-md border border-[#e4e8e8] px-3.5 text-[13px] font-bold text-[#333] transition-colors hover:border-[#0b6e66] hover:text-[#0b6e66] dark:border-[#2c2c2c] dark:text-[#e5e5e5] dark:hover:border-[#39C5BB] dark:hover:text-[#39C5BB]"
              >
                <Send className="h-4 w-4" aria-hidden />
                문의하기
              </a>
              <a
                href="https://www.buymeacoffee.com/mikumiku"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-md border border-[#e4e8e8] px-3.5 text-[13px] font-bold text-[#333] transition-colors hover:border-[#0b6e66] hover:text-[#0b6e66] dark:border-[#2c2c2c] dark:text-[#e5e5e5] dark:hover:border-[#39C5BB] dark:hover:text-[#39C5BB]"
              >
                <Coffee className="h-4 w-4" aria-hidden />
                개발자에게 커피 사주기
              </a>
            </div>
          </div>

          {/* 생일 */}
          <div>
            <h4 className={columnTitleClass}>Vocaloid Birthdays</h4>
            {/* 다가오는 생일 카드: 가까운 4명만, 전체 목록은 전체 보기 모달에서 */}
            <ul className="mt-3 flex flex-col gap-2">
              {sortedBirthdays.slice(0, 4).map((vocaloid) => (
                <li
                  key={vocaloid.name}
                  className="flex items-center gap-2.5 rounded-xl border border-[#e4e8e8] px-3 py-2.5 dark:border-[#2c2c2c]"
                  style={vocaloid.isHighlight
                    ? { borderColor: vocaloid.color, backgroundColor: `${vocaloid.color}1f` }
                    : undefined}
                >
                  <span aria-hidden className="h-2.5 w-2.5 shrink-0 rounded-full ring-1 ring-black/15 dark:ring-white/50" style={{ backgroundColor: vocaloid.color }} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold leading-snug text-[#111] [overflow-wrap:anywhere] dark:text-[#f1f1f1]">{vocaloid.name}</span>
                    <span className="block text-xs tabular-nums text-neutral-500 dark:text-neutral-400">
                      {String(vocaloid.month).padStart(2, '0')}.{String(vocaloid.day).padStart(2, '0')}
                      {vocaloid.isHighlight ? ` · ${vocaloid.anniversary}주년` : ''}
                    </span>
                  </span>
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-extrabold tabular-nums ${
                    vocaloid.isHighlight
                      ? 'bg-[#FF7BAC] text-[#2b0a18]'
                      : vocaloid.sortKey <= 7
                        ? 'bg-[#39C5BB] text-[#04211e]'
                        : 'bg-[#f0f3f3] text-[#526161] dark:bg-[#232323] dark:text-[#b3b3b3]'
                  }`}>
                    {vocaloid.isHighlight ? '오늘' : vocaloid.dDayText}
                  </span>
                </li>
              ))}
            </ul>
            {sortedBirthdays.length > 0 && (
              <button
                type="button"
                onClick={() => setIsBirthdayModalOpen(true)}
                className={moreButtonClass}
              >
                전체 보기
                <ArrowRight className="h-4 w-4" aria-hidden />
              </button>
            )}
          </div>

          {/* 연결 사이트 */}
          <div>
            <h4 className={columnTitleClass}>Vocaloid Sites</h4>
            {/* 행 리스트: 2열, 많으면 내부 스크롤. 마지막 행은 구분선 제외 */}
            <ul className="mt-2 grid max-h-[16rem] grid-cols-2 content-start gap-x-5 overflow-y-auto overscroll-contain pr-1 [scrollbar-width:thin] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[#39C5BB] [&::-webkit-scrollbar-track]:bg-transparent">
              {sitesForFooter.map((site, i) => (
                <li key={site.name}>
                  <LinkedSiteCard
                    site={site}
                    className={i >= sitesForFooter.length - (sitesForFooter.length % 2 || 2) ? 'border-b-0' : ''}
                  />
                </li>
              ))}
            </ul>
            {sites.length > sitesForFooter.length && (
              <button
                type="button"
                onClick={() => setIsLinkedSitesModalOpen(true)}
                className={moreButtonClass}
              >
                전체 보기
                <ArrowRight className="h-4 w-4" aria-hidden />
              </button>
            )}
          </div>
        </div>

        <div className="border-t border-[#e4e8e8] pb-7 pt-5 text-xs leading-[1.7] text-[#526161] dark:border-[#2c2c2c] dark:text-[#b3b3b3]">
          <p className="font-bold text-[#333] dark:text-[#e5e5e5]">
            &copy; {currentYear} Hatsunemiku.me
          </p>
          <p>
            This is a non-commercial fan-made website. All characters, music,
            and other trademarks/copyrights are the property of their
            respective owners, including Crypton Future Media, INC.
          </p>
          <p>
            Ranking data is provided under the{' '}
            <a
              href="https://wiki.vocadb.net/docs/license"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#0b6e66] hover:underline dark:text-[#39C5BB]"
            >
              Creative Commons Attribution license
            </a>{' '}
            by{' '}
            <a
              href="https://vocadb.net/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#0b6e66] hover:underline dark:text-[#39C5BB]"
            >
              VocaDB
            </a>
            .
          </p>
        </div>
      </div>

      {isBirthdayModalOpen && (
        <FooterModal
          eyebrow="VOCALOID BIRTHDAYS"
          title="보컬로이드 생일"
          flushTop
          onClose={() => setIsBirthdayModalOpen(false)}
        >
          <div>
            {birthdaysByMonth.map((group) => (
              <section key={group.month} aria-label={`${group.month}월 생일`}>
                <h4 className="sticky top-0 z-10 -mx-6 flex items-baseline gap-2 border-b border-[#e4e8e8] bg-[#fffef9] px-6 pb-2 pt-4 text-sm font-extrabold text-[#111] dark:border-[#2c2c2c] dark:bg-[#1e2120] dark:text-[#f1f1f1]">
                  {group.month}월
                  <span className="text-xs font-semibold tabular-nums text-neutral-500 dark:text-neutral-400">{group.items.length}명</span>
                </h4>
                <ul className="grid grid-cols-1">
                  {group.items.map((vocaloid) => (
                    <BirthdayListItem key={vocaloid.name} vocaloid={vocaloid} />
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </FooterModal>
      )}

      {isLinkedSitesModalOpen && (
        <FooterModal
          eyebrow="VOCALOID SITES"
          title="보컬로이드 사이트"
          onClose={() => setIsLinkedSitesModalOpen(false)}
        >
          <ul className="grid grid-cols-2 gap-x-5">
            {sites.map((site, i) => (
              <li key={site.name}>
                <LinkedSiteCard
                  site={site}
                  className={i >= sites.length - (sites.length % 2 || 2) ? 'border-b-0' : ''}
                />
              </li>
            ))}
          </ul>
        </FooterModal>
      )}
    </footer>
  );
}
