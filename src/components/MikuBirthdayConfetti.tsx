'use client';

import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react';
import Image from 'next/image';
import { X } from 'lucide-react';
import confetti from 'canvas-confetti';
import type { VocaBirthday } from '@/services/birthdayService';
import type { BirthdayProfile } from '@/services/birthdayImageService';
import { useModalFocusTrap } from '@/hooks/useModalFocusTrap';
import { AnimatePresence } from 'motion/react';
import { AnimatedOverlay } from './motion';

interface BirthdayVocaloid {
  name: string;
  color: string;
  /** 생일(출시일) 원본 날짜 — 워터마크·주년 표시에 쓴다. */
  date?: Date | string;
  profiles?: BirthdayProfile[];
}

/**
 * 한국 시간 기준 오늘 생일인 보컬로이드가 있으면
 * 생일 팝업과 함께 양쪽에서 5초간 캐릭터 색상 폭죽을 터뜨린다.
 * "오늘 하루 그만보기" 쿠키가 있으면 표시하지 않는다.
 * 비프로덕션에서는 ?birthday-preview=1 로 쿠키를 무시하고 미리 볼 수 있다.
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

/** VocaDB 프로필 이미지가 없거나 로드에 실패하면 DB 색상 원으로 대체한다. */
function BirthdayAvatar({
  profile,
  color,
}: {
  profile: BirthdayProfile;
  color: string;
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const initial =
    profile.name.trim().split(/\s+/).at(-1)?.charAt(0).toUpperCase() ?? '?';

  const ringStyle = {
    background: `linear-gradient(135deg, ${color}, #ff7bac, #39c5bb)`,
  };

  if (!profile.imageUrl || imageFailed) {
    return (
      <span
        className="block rounded-full p-[5px] shadow-md"
        style={ringStyle}
      >
        <span
          className="flex h-[7.5rem] w-[7.5rem] items-center justify-center rounded-full border-4 border-[var(--card)] text-4xl font-black text-white"
          style={{ backgroundColor: color }}
        >
          {initial}
        </span>
      </span>
    );
  }

  return (
    <span className="block rounded-full p-[5px] shadow-md" style={ringStyle}>
      <Image
        src={profile.imageUrl}
        alt=""
        width={240}
        height={240}
        className="h-[7.5rem] w-[7.5rem] rounded-full border-4 border-[var(--card)] object-cover object-top"
        style={{ backgroundColor: color }}
        onError={() => setImageFailed(true)}
      />
    </span>
  );
}

export function MikuBirthdayConfetti({
  birthdays,
  previewEnabled = false,
}: {
  birthdays: VocaBirthday[];
  previewEnabled?: boolean;
}) {
  const [birthdayVocaloids, setBirthdayVocaloids] = useState<BirthdayVocaloid[]>([]);
  const [showBirthdayPopup, setShowBirthdayPopup] = useState(false);
  const [isPreview, setIsPreview] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const preview =
      previewEnabled &&
      new URLSearchParams(window.location.search).get('birthday-preview') === '1';
    setIsPreview(preview);

    const cookieValue = document.cookie
      .split('; ')
      .find((row) => row.startsWith('hideBirthdayPopup='));
    if (cookieValue && !preview) return;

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

    let selectedVocaloids: BirthdayVocaloid[] = todayVocaloids.map((v) => ({
      name: v.name,
      color: v.color,
      date: v.date,
    }));

    if (preview && selectedVocaloids.length === 0) {
      // 프리뷰에서는 실제 생일 데이터 중 가장 가까운 생일(같은 날짜면 함께)을 보여준다.
      const withDaysUntil = birthdays.map((v) => {
        const birthDate = new Date(v.date);
        let nextBirthday = Date.UTC(
          today.getUTCFullYear(),
          birthDate.getMonth(),
          birthDate.getDate(),
        );
        if (nextBirthday < today.getTime()) {
          nextBirthday = Date.UTC(
            today.getUTCFullYear() + 1,
            birthDate.getMonth(),
            birthDate.getDate(),
          );
        }
        return { vocaloid: v, daysUntil: nextBirthday - today.getTime() };
      });
      const nearest = Math.min(...withDaysUntil.map((item) => item.daysUntil));
      selectedVocaloids = withDaysUntil
        .filter((item) => item.daysUntil === nearest)
        .map(({ vocaloid }) => ({
          name: vocaloid.name,
          color: vocaloid.color,
          date: vocaloid.date,
        }));

      if (selectedVocaloids.length === 0) {
        selectedVocaloids = [
          { name: '카가미네 린', color: '#F5C518' },
          { name: '카가미네 렌', color: '#F5C518' },
        ];
      }
    }

    if (selectedVocaloids.length === 0) return;

    setBirthdayVocaloids(selectedVocaloids);
    setShowBirthdayPopup(true);

    // 이미지가 도착하기 전에는 색상 원을 보여주고, 도착하면 아바타만 교체한다.
    const profileController = new AbortController();
    fetch('/api/birthday-profile-images', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        names: selectedVocaloids.map((vocaloid) => vocaloid.name),
      }),
      signal: profileController.signal,
    })
      .then(async (response) => {
        if (!response.ok) return;
        const data = (await response.json()) as {
          profiles?: Record<string, BirthdayProfile[]>;
        };
        if (!data.profiles) return;
        setBirthdayVocaloids((current) =>
          current.map((vocaloid) => ({
            ...vocaloid,
            profiles: data.profiles?.[vocaloid.name] ?? vocaloid.profiles,
          })),
        );
      })
      .catch(() => {
        // 조회 실패 시 색상 원 폴백을 유지한다.
      });

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return () => profileController.abort();
    }

    const duration = 5 * 1000;
    const animationEnd = Date.now() + duration;
    // 캐릭터 색상에 흰색·금색을 섞어 반짝이는 느낌을 준다.
    const colors = [
      ...selectedVocaloids.map((v) => v.color),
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
    return () => {
      profileController.abort();
      cancelAnimationFrame(rafId);
    };
  }, [birthdays, previewEnabled]);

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
    // 프리뷰에서는 실제 생일 팝업까지 숨기지 않도록 쿠키를 남기지 않는다.
    if (!isPreview) {
      const expires = new Date();
      expires.setDate(expires.getDate() + 1);
      document.cookie = `hideBirthdayPopup=true;expires=${expires.toUTCString()};path=/`;
    }
    setShowBirthdayPopup(false);
  };

  // 퇴장 애니메이션을 위해 조기 반환 대신 AnimatePresence 조건부 렌더링을 쓴다.
  const isOpen = showBirthdayPopup && birthdayVocaloids.length > 0;

  const renderNames = () => (
    <>
      {birthdayVocaloids.map((v, index) => (
        <Fragment key={v.name}>
          <span>{v.name}</span>
          {index < birthdayVocaloids.length - 1 && ' · '}
        </Fragment>
      ))}
    </>
  );

  const firstDate = birthdayVocaloids[0]?.date
    ? new Date(birthdayVocaloids[0].date)
    : null;
  const dateWatermark = firstDate
    ? `${firstDate.getMonth() + 1}.${String(firstDate.getDate()).padStart(2, '0')}`
    : null;
  const anniversary = firstDate
    ? new Date().getFullYear() - firstDate.getFullYear()
    : 0;
  const dateLabel = firstDate
    ? `${firstDate.getMonth() + 1}월 ${firstDate.getDate()}일${anniversary > 0 ? ` · ${anniversary}주년` : ''}을 축하합니다`
    : '함께 축하해주세요!';
  const heroColors = birthdayVocaloids.map((v) => v.color);
  const heroBackground = `linear-gradient(160deg, ${heroColors
    .map((color) => `color-mix(in srgb, ${color} 22%, transparent)`)
    .join(', ')}, rgba(255, 123, 172, 0.14) 55%, rgba(57, 197, 187, 0.18))`;

  return (
    <AnimatePresence>
      {isOpen && (
    <BirthdayPopupShell key="birthday-popup" onClose={() => setShowBirthdayPopup(false)}>
    <AnimatedOverlay
      variant="center"
      onBackdropClick={() => setShowBirthdayPopup(false)}
      backdropClassName="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      panelRole="dialog"
      panelAriaLabel={`오늘은 ${birthdayVocaloids.map((v) => v.name).join(', ')}의 생일입니다`}
      panelClassName="relative w-full max-w-sm overflow-hidden rounded-[1.75rem] border-[1.5px] border-neutral-300 bg-[var(--card)] text-center shadow-2xl dark:border-[var(--line)]"
    >
        {/* 상단 히어로: 캐릭터 색상 그라데이션 + 피아노롤 격자 + 날짜 워터마크 */}
        <div
          className="relative px-6 pt-9"
          style={{ background: heroBackground }}
        >
          <div
            aria-hidden
            className="absolute inset-0 opacity-30"
            style={{
              backgroundImage:
                'linear-gradient(var(--line) 1px, transparent 1px), linear-gradient(90deg, var(--line) 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          />
          {dateWatermark && (
            <span
              aria-hidden
              className="absolute left-1/2 top-4 -translate-x-1/2 whitespace-nowrap text-7xl font-black leading-none opacity-45"
              style={{
                color: 'transparent',
                WebkitTextStroke: `1.5px ${heroColors[0]}`,
              }}
            >
              {dateWatermark}
            </span>
          )}
          <span className="relative inline-block rounded-full bg-[var(--card)] px-3.5 py-1 text-xs font-extrabold text-[var(--accent)] shadow-sm">
            오늘은 생일이에요
          </span>
          {/* 아바타 영역: VocaDB 프로필 이미지, 없으면 DB 색상 원. 히어로 경계에 걸친다. */}
          <div
            aria-hidden
            className="relative z-10 -mb-12 mt-5 flex justify-center -space-x-5"
          >
            {birthdayVocaloids.flatMap((v) =>
              (v.profiles?.length
                ? v.profiles
                : [{ name: v.name, imageUrl: null }]
              ).map((profile) => (
                <BirthdayAvatar
                  key={`${v.name}-${profile.name}-${profile.imageUrl ?? 'fallback'}`}
                  profile={profile}
                  color={v.color}
                />
              )),
            )}
          </div>
        </div>
        <div className="px-6 pb-6 pt-16">
          <h2 className="text-2xl font-black tracking-tight text-neutral-900 dark:text-neutral-50">
            {renderNames()}
          </h2>
          <p className="mt-1.5 text-sm text-neutral-600 dark:text-neutral-300">
            {dateLabel}
          </p>
          <div className="mt-6 flex gap-2">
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
    </AnimatedOverlay>
    </BirthdayPopupShell>
      )}
    </AnimatePresence>
  );
}