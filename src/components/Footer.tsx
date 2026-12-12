'use client';

import React, { useEffect, useState } from 'react';
import { ArrowRight, Coffee, ExternalLink, Send, X } from 'lucide-react';
import { LinkedSiteCard } from './LinkedSiteCard';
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
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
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
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="flex max-h-[90vh] w-full max-w-md flex-col rounded-t-2xl border border-neutral-200 bg-white p-6 shadow-2xl dark:border-[#2c2c2c] dark:bg-[#1c1c1c] sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex shrink-0 items-center justify-between">
          <h3 className="text-lg font-extrabold text-neutral-900 dark:text-neutral-50">
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="flex h-8 w-8 items-center justify-center rounded-full text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700 dark:hover:bg-white/10 dark:hover:text-neutral-200"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>
        <div className="overflow-y-auto pr-1">{children}</div>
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

  const columnTitleClass =
    'border-b border-[#e4e8e8] pb-2.5 text-sm font-extrabold text-[#111] dark:border-[#2c2c2c] dark:text-[#f1f1f1]';
  const moreButtonClass =
    'mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-neutral-600 transition-colors hover:text-miku-600 dark:text-neutral-300 dark:hover:text-miku-400';

  return (
    <footer className="border-t-2 border-[#111] bg-white dark:border-[#f1f1f1] dark:bg-[#0f0f0f]">
      <div className="site-container">
        <div className="grid grid-cols-1 gap-8 py-6 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1fr)] md:gap-10 md:py-8">
          {/* 소개 */}
          <div>
            <h3 className="text-lg leading-none tracking-tight text-[#111] dark:text-[#f1f1f1]">
              <span className="font-[850]">Hatsune</span>
              <span className="font-[460]">miku</span>
              <span className="relative font-[850] text-[#39C5BB]">.<span aria-hidden className="absolute -top-[.66em] left-1/2 -translate-x-1/2 rotate-[8deg] text-[.4em] font-extrabold text-[#0b6e66] dark:text-[#39C5BB]">♪</span></span>
              <span className="font-[850] tracking-tight text-[#0b6e66] dark:text-[#39C5BB]">me</span>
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
            <ul className="mt-1.5">
              {sortedBirthdays.slice(0, 5).map((vocaloid) => (
                <BirthdayListItem key={vocaloid.name} vocaloid={vocaloid} />
              ))}
            </ul>
            {sortedBirthdays.length > 5 && (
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
            <ul className="mt-1.5 grid grid-cols-2 gap-x-4">
              {sitesForFooter.map((site) => (
                <li key={site.name}>
                  <LinkedSiteCard site={site} />
                </li>
              ))}
            </ul>
            {sites.length > sitesForFooter.length && (
              <button
                type="button"
                onClick={() => setIsLinkedSitesModalOpen(true)}
                className={moreButtonClass}
              >
                <ExternalLink className="h-4 w-4" aria-hidden />
                전체 보기
              </button>
            )}
          </div>
        </div>

        <div className="border-t border-[#e4e8e8] pb-7 pt-5 text-xs leading-[1.7] text-neutral-500 dark:border-[#2c2c2c] dark:text-neutral-400">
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
              className="text-miku-600 hover:underline dark:text-miku-400"
            >
              Creative Commons Attribution license
            </a>{' '}
            by{' '}
            <a
              href="https://vocadb.net/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-miku-600 hover:underline dark:text-miku-400"
            >
              VocaDB
            </a>
            .
          </p>
        </div>
      </div>

      {isBirthdayModalOpen && (
        <FooterModal
          title="보컬로이드 생일"
          onClose={() => setIsBirthdayModalOpen(false)}
        >
          <ul className="grid grid-cols-[auto_1fr]">
            {sortedBirthdays.map((vocaloid) => (
              <BirthdayListItem key={vocaloid.name} vocaloid={vocaloid} />
            ))}
          </ul>
        </FooterModal>
      )}

      {isLinkedSitesModalOpen && (
        <FooterModal
          title="보컬로이드 사이트"
          onClose={() => setIsLinkedSitesModalOpen(false)}
        >
          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {sites.map((site) => (
              <li key={site.name}>
                <LinkedSiteCard site={site} />
              </li>
            ))}
          </ul>
        </FooterModal>
      )}
    </footer>
  );
}
