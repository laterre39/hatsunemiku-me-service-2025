'use client';

import React, { useEffect, useState } from 'react';
import { ArrowRight, Coffee, ExternalLink, Heart, Send, X } from 'lucide-react';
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
    'text-xs font-extrabold uppercase tracking-[0.18em] text-neutral-400 dark:text-neutral-500';
  const moreButtonClass =
    'mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-neutral-600 transition-colors hover:text-miku-600 dark:text-neutral-300 dark:hover:text-miku-400';

  return (
    <footer className="border-t border-neutral-200 bg-white dark:border-[#2c2c2c] dark:bg-[#0f0f0f]">
      <div className="site-container py-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-3">
          {/* 소개 */}
          <div>
            <p className="text-xl tracking-tight text-neutral-900 dark:text-white">
              <span className="font-extrabold">Hatsune</span>
              <span className="font-light">miku</span>
              <span className="font-extrabold text-[#39C5BB]">.me</span>
              <span aria-hidden className="ml-0.5 align-super text-[10px] font-bold text-[#39C5BB]">
                ♪
              </span>
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-xs font-bold tracking-[0.18em] text-neutral-400 dark:text-neutral-500">
              39AREA
              <NegiIcon className="h-4 w-4 text-miku-500 dark:text-miku-400" />
            </p>
            <p className="mt-4 text-sm leading-relaxed text-neutral-500 dark:text-neutral-400">
              하츠네 미쿠를 향한 팬심을 담아 한줄 한줄 정성스럽게
              개발했습니다.
              <br />
              <span className="font-bold text-miku-600 dark:text-miku-400">
                미쿠미쿠하게 해줄게 ♪
              </span>
            </p>
            <p className="mt-4 flex items-center gap-1.5 text-sm text-neutral-500 dark:text-neutral-400">
              <Heart className="h-3.5 w-3.5 fill-miku-pink text-miku-pink" aria-hidden />
              문의·건의사항·편집자 지원 환영합니다.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <a
                href="mailto:contact@hatsunemiku.me"
                className="inline-flex items-center gap-2 rounded-full border border-neutral-300 px-4 py-2 text-sm font-bold text-neutral-700 transition-colors hover:border-[#39C5BB] hover:text-[#1f7a73] dark:border-[#2c2c2c] dark:text-neutral-200 dark:hover:text-[#39C5BB]"
              >
                <Send className="h-4 w-4" aria-hidden />
                문의하기
              </a>
              <a
                href="https://www.buymeacoffee.com/mikumiku"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-neutral-300 px-4 py-2 text-sm font-bold text-neutral-700 transition-colors hover:border-[#39C5BB] hover:text-[#1f7a73] dark:border-[#2c2c2c] dark:text-neutral-200 dark:hover:text-[#39C5BB]"
              >
                <Coffee className="h-4 w-4" aria-hidden />
                커피 사주기
              </a>
            </div>
          </div>

          {/* 생일 */}
          <div>
            <h4 className={columnTitleClass}>Vocaloid Birthdays</h4>
            <ul className="mt-3 grid grid-cols-[auto_1fr]">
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
            <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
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

        <div className="mt-12 border-t border-neutral-200 pt-6 dark:border-[#2c2c2c]">
          <p className="text-sm font-bold text-neutral-700 dark:text-neutral-200">
            &copy; {currentYear} Hatsunemiku.me
          </p>
          <p className="mt-1.5 text-[11px] leading-relaxed text-neutral-400 dark:text-neutral-500">
            This is a non-commercial fan-made website. All characters, music,
            and other trademarks/copyrights are the property of their
            respective owners, including Crypton Future Media, INC.
          </p>
          <p className="mt-1 text-[11px] text-neutral-400 dark:text-neutral-500">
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
