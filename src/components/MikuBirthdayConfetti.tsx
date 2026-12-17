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
    // 캐릭터 색상에 흰색·금색을 섞어 반짝이는 느낌을 준다.
    const colors = [
      ...todayVocaloids.map((v) => v.color),
      '#ffffff',
      '#f2c94c',
    ];
    let rafId = 0;

    // 시작 버스트: 모달 등장 순간 중앙과 양쪽에서 크게 한 번 터진다.
    confetti({
      particleCount: 90,
      spread: 100,
      startVelocity: 42,
      origin: { x: 0.5, y: 0.45 },
      colors,
      zIndex: 60,
    });
    confetti({
      particleCount: 55,
      angle: 60,
      spread: 70,
      startVelocity: 55,
      origin: { x: 0, y: 0.7 },
      colors,
      zIndex: 60,
    });
    confetti({
      particleCount: 55,
      angle: 120,
      spread: 70,
      startVelocity: 55,
      origin: { x: 1, y: 0.7 },
      colors,
      zIndex: 60,
    });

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
        className="birthday-popup-enter relative w-full max-w-sm overflow-hidden rounded-3xl border-[1.5px] border-neutral-300 bg-[var(--card)] text-center shadow-2xl dark:border-[var(--line)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 캐릭터 색상 상단 밴드 */}
        <div
          aria-hidden
          className="flex h-2"
        >
          {birthdayVocaloids.map((v) => (
            <span
              key={v.name}
              className="h-full flex-1"
              style={{ backgroundColor: v.color }}
            />
          ))}
        </div>
        <div className="p-8 pt-7">
          <span className="inline-block rounded-full bg-[var(--mint-chip)] px-3 py-1 text-xs font-extrabold text-[var(--accent)]">
            오늘은 생일이에요
          </span>
          {/* 아바타 영역: 캐릭터 색상 원 + 이름 첫 글자 */}
          <div aria-hidden className="mt-5 flex justify-center -space-x-3">
            {birthdayVocaloids.map((v) => (
              <span
                key={v.name}
                className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-[var(--card)] text-2xl font-black text-white shadow-md"
                style={{ backgroundColor: v.color }}
              >
                {v.name.charAt(0)}
              </span>
            ))}
          </div>
          <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-neutral-900 dark:text-neutral-50">
            Happy Birthday, {renderNames()}!
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-neutral-600 dark:text-neutral-300">
            오늘은 {renderNames()}의 생일입니다.
            <br />
            함께 축하해주세요!
          </p>
          <div className="mt-7 flex gap-2">
            <button
              type="button"
              onClick={handleStopShowing}
              className="min-h-11 flex-1 rounded-full border-[1.5px] border-neutral-300 px-4 py-2.5 text-sm font-semibold text-neutral-600 transition-colors hover:border-miku-400 hover:text-miku-600 dark:border-[var(--line)] dark:text-neutral-300 dark:hover:text-miku-400"
            >
              오늘 하루 그만보기
            </button>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={() => setShowBirthdayPopup(false)}
              className="min-h-11 flex-1 rounded-full bg-miku-400 px-4 py-2.5 text-sm font-extrabold text-miku-ink transition-colors hover:bg-miku-300"
            >
              축하하기
            </button>
          </div>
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