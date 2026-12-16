'use client';

import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react';
import { X } from 'lucide-react';
import confetti from 'canvas-confetti';
import type { VocaBirthday } from '@/services/birthdayService';
import { useModalFocusTrap } from '@/hooks/useModalFocusTrap';

interface BirthdayVocaloid {
  name: string;
  color: string;
}

/**
 * 한국 시간 기준 오늘 생일인 보컬로이드가 있으면
 * 생일 팝업과 함께 양쪽에서 5초간 캐릭터 색상 폭죽을 터뜨린다.
 * "오늘 하루 그만보기" 쿠키가 있으면 표시하지 않는다.
 */

/** 팝업이 실제로 표시될 때만 마운트되어 포커스 트랩을 건다. */
function BirthdayPopupShell({
  onClose,
  children,
}: {
  onClose: () => void;
  children: ReactNode;
}) {
  const trapRef = useModalFocusTrap<HTMLDivElement>();
  return (
    <div ref={trapRef} onClick={onClose} className="contents">
      {children}
    </div>
  );
}

export function MikuBirthdayConfetti({
  birthdays,
}: {
  birthdays: VocaBirthday[];
}) {
  const [birthdayVocaloids, setBirthdayVocaloids] = useState<BirthdayVocaloid[]>([]);
  const [showBirthdayPopup, setShowBirthdayPopup] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const cookieValue = document.cookie
      .split('; ')
      .find((row) => row.startsWith('hideBirthdayPopup='));
    if (cookieValue) return;

    const kstDateString = new Date().toLocaleDateString('en-CA', {
      timeZone: 'Asia/Seoul',
    });
    const today = new Date(`${kstDateString}T00:00:00Z`);
    const month = today.getUTCMonth() + 1;
    const day = today.getUTCDate();

    const todayVocaloids = birthdays.filter((v) => {
      const birthDate = new Date(v.date);
      return birthDate.getMonth() + 1 === month && birthDate.getDate() === day;
    });

    if (todayVocaloids.length === 0) return;

    setBirthdayVocaloids(
      todayVocaloids.map((v) => ({ name: v.name, color: v.color })),
    );
    setShowBirthdayPopup(true);

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const duration = 5 * 1000;
    const animationEnd = Date.now() + duration;
    const colors = todayVocaloids.map((v) => v.color);
    let rafId = 0;

    const frame = () => {
      if (Date.now() > animationEnd) return;
      confetti({
        particleCount: 3,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors,
        zIndex: 60,
      });
      confetti({
        particleCount: 3,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors,
        zIndex: 60,
      });
      rafId = requestAnimationFrame(frame);
    };

    frame();
    return () => cancelAnimationFrame(rafId);
  }, [birthdays]);

  useEffect(() => {
    if (!showBirthdayPopup) return;
    closeButtonRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowBirthdayPopup(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [showBirthdayPopup]);

  const handleStopShowing = () => {
    const expires = new Date();
    expires.setDate(expires.getDate() + 1);
    document.cookie = `hideBirthdayPopup=true;expires=${expires.toUTCString()};path=/`;
    setShowBirthdayPopup(false);
  };

  if (!showBirthdayPopup || birthdayVocaloids.length === 0) {
    return null;
  }

  const renderNames = () => (
    <>
      {birthdayVocaloids.map((v, index) => (
        <Fragment key={v.name}>
          <span className="font-bold" style={{ color: v.color }}>
            {v.name}
          </span>
          {index < birthdayVocaloids.length - 1 && ', '}
        </Fragment>
      ))}
    </>
  );

  return (
    <BirthdayPopupShell onClose={() => setShowBirthdayPopup(false)}>
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={() => setShowBirthdayPopup(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`오늘은 ${birthdayVocaloids.map((v) => v.name).join(', ')}의 생일입니다`}
        className="relative w-full max-w-md border-[1.5px] border-neutral-300 bg-white p-8 text-center shadow-2xl dark:border-[#3a3a3a] dark:bg-[#1c1c1c]"
        onClick={(e) => e.stopPropagation()}
      >
        <div aria-hidden className="mb-4 flex justify-center gap-1.5">
          {birthdayVocaloids.map((v) => (
            <span
              key={v.name}
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: v.color }}
            />
          ))}
        </div>
        <h2 className="text-2xl font-extrabold tracking-tight text-neutral-900 dark:text-neutral-50">
          Happy Birthday, {renderNames()}!
        </h2>
        <p className="mt-3 text-[15px] leading-relaxed text-neutral-600 dark:text-neutral-300">
          오늘은 {renderNames()}의 생일입니다.
          <br />
          함께 축하해주세요!
        </p>
        <div className="mt-7 flex justify-center gap-2">
          <button
            ref={closeButtonRef}
            type="button"
            onClick={() => setShowBirthdayPopup(false)}
            className="min-h-11 bg-miku-400 px-5 py-2.5 text-sm font-bold text-neutral-900 transition-colors hover:bg-miku-300"
          >
            닫기
          </button>
          <button
            type="button"
            onClick={handleStopShowing}
            className="min-h-11 border-[1.5px] border-neutral-300 px-5 py-2.5 text-sm font-semibold text-neutral-600 transition-colors hover:border-miku-400 hover:text-miku-600 dark:border-[#3a3a3a] dark:text-neutral-300 dark:hover:text-miku-400"
          >
            오늘 하루 그만보기
          </button>
        </div>
        <button
          type="button"
          onClick={() => setShowBirthdayPopup(false)}
          aria-label="생일 팝업 닫기"
          className="absolute right-2 top-2 flex h-11 w-11 items-center justify-center rounded-full text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700 dark:hover:bg-white/10 dark:hover:text-neutral-200"
        >
          <X className="h-5 w-5" aria-hidden />
        </button>
      </div>
    </div>
    </BirthdayPopupShell>
  );
}