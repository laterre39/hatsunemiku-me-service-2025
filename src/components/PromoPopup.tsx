'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { X } from 'lucide-react';
import type { PromoPopup as PromoPopupData } from '@/services/promoPopupService';
import { useModalFocusTrap } from '@/hooks/useModalFocusTrap';

/**
 * 자체 홍보·공지 팝업.
 * - 여러 개면 우선순위 가장 높은 하나만. 생일 팝업과는 별개로 독립 동작한다.
 * - "오늘 하루 그만보기"는 한국 시간 자정까지 쿠키, X·배경·ESC 닫기는 이번 방문(sessionStorage)만 숨긴다.
 * - 모바일 바텀시트, 데스크톱 중앙 모달. 0.8초 뒤 등장.
 */

function hasCookie(name: string): boolean {
  return document.cookie
    .split('; ')
    .some((row) => row.startsWith(`${name}=`));
}

/** 한국 시간 다음 자정까지 남은 시각을 쿠키 만료로 쓴다. */
function nextKstMidnight(): Date {
  const kstNow = new Date(
    new Date().toLocaleString('en-US', { timeZone: 'Asia/Seoul' }),
  );
  const kstMidnight = new Date(kstNow);
  kstMidnight.setHours(24, 0, 0, 0);
  return new Date(Date.now() + (kstMidnight.getTime() - kstNow.getTime()));
}

export function PromoPopup({
  popups,
}: {
  popups: PromoPopupData[];
}) {
  const pathname = usePathname();
  const [active, setActive] = useState<PromoPopupData | null>(null);
  const [imageFailed, setImageFailed] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const trapRef = useModalFocusTrap<HTMLDivElement>();

  useEffect(() => {
    setActive(null);
    setImageFailed(false);
    if (pathname.startsWith('/admin') || pathname.startsWith('/auth')) return;

    const now = Date.now();
    const candidate = popups.find((popup) => {
      if (popup.displayScope === 'home' && pathname !== '/') return false;
      if (popup.startsAt && new Date(popup.startsAt).getTime() > now) return false;
      if (popup.endsAt && new Date(popup.endsAt).getTime() <= now) return false;
      if (hasCookie(`hidePromoPopup-${popup.id}`)) return false;
      try {
        if (sessionStorage.getItem(`promoPopupClosed-${popup.id}`)) return false;
      } catch {
        // sessionStorage 접근 불가 환경에서는 그냥 표시한다
      }
      return true;
    });
    if (!candidate) return;

    const timer = window.setTimeout(() => setActive(candidate), 800);
    return () => window.clearTimeout(timer);
  }, [pathname, popups]);

  useEffect(() => {
    if (!active) return;
    closeButtonRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeForVisit(active.id);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [active]);

  const closeForVisit = (id: number) => {
    try {
      sessionStorage.setItem(`promoPopupClosed-${id}`, '1');
    } catch {
      // 저장 실패 시 이번 화면에서만 닫힌다
    }
    setActive(null);
  };

  const hideForToday = (id: number) => {
    document.cookie = `hidePromoPopup-${id}=true;expires=${nextKstMidnight().toUTCString()};path=/`;
    setActive(null);
  };

  if (!active) return null;

  const isExternalLink = active.linkUrl?.startsWith('https://');
  const primaryButtonClass =
    'flex min-h-11 flex-1 items-center justify-center rounded-full bg-miku-400 px-4 py-2.5 text-sm font-extrabold text-miku-ink transition-colors hover:bg-miku-300';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center sm:p-4"
      onClick={() => closeForVisit(active.id)}
    >
      <div
        ref={trapRef}
        role="dialog"
        aria-modal="true"
        aria-label={active.title}
        className="promo-popup-enter relative max-h-[92dvh] w-full overflow-y-auto rounded-t-[1.75rem] border-[1.5px] border-neutral-300 bg-[var(--card)] shadow-2xl dark:border-[var(--line)] sm:max-w-md sm:rounded-[1.75rem]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 모바일 바텀시트 손잡이 */}
        <span
          aria-hidden
          className="mx-auto mt-2.5 block h-1 w-10 rounded-full bg-[var(--line)] sm:hidden"
        />
        {active.imageUrl && !imageFailed && (
          // 어드민이 넣는 임의 https 이미지라 next/image 도메인 제한을 피한다
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={active.imageUrl}
            alt=""
            className="mt-3 aspect-[4/3] w-full object-cover sm:mt-0"
            onError={() => setImageFailed(true)}
          />
        )}
        <div className="px-6 pb-6 pt-5">
          <h2 className="text-xl font-black tracking-tight text-neutral-900 dark:text-neutral-50">
            {active.title}
          </h2>
          {active.description && (
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
              {active.description}
            </p>
          )}
          <div className="mt-6 flex gap-2">
            <button
              type="button"
              onClick={() => hideForToday(active.id)}
              className="min-h-11 flex-1 rounded-full border-[1.5px] border-neutral-300 px-4 py-2.5 text-sm font-semibold text-neutral-600 transition-colors hover:border-miku-400 hover:text-miku-600 dark:border-[var(--line)] dark:text-neutral-300 dark:hover:text-miku-400"
            >
              오늘 하루 그만보기
            </button>
            {active.linkUrl ? (
              isExternalLink ? (
                <a
                  href={active.linkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => closeForVisit(active.id)}
                  className={primaryButtonClass}
                >
                  {active.buttonLabel}
                </a>
              ) : (
                <Link
                  href={active.linkUrl}
                  onClick={() => closeForVisit(active.id)}
                  className={primaryButtonClass}
                >
                  {active.buttonLabel}
                </Link>
              )
            ) : (
              <button
                type="button"
                onClick={() => closeForVisit(active.id)}
                className={primaryButtonClass}
              >
                {active.buttonLabel}
              </button>
            )}
          </div>
        </div>
        <button
          ref={closeButtonRef}
          type="button"
          onClick={() => closeForVisit(active.id)}
          aria-label="팝업 닫기"
          className="absolute right-2 top-2 flex h-11 w-11 items-center justify-center rounded-full text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700 dark:hover:bg-white/10 dark:hover:text-neutral-200"
        >
          <X className="h-5 w-5" aria-hidden />
        </button>
      </div>
    </div>
  );
}
