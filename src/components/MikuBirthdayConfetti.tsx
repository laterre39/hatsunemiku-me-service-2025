'use client';

import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react';
import Image from 'next/image';
import { X } from 'lucide-react';
import confetti from 'canvas-confetti';
import type { VocaBirthday } from '@/services/birthdayService';
import type { BirthdayProfile } from '@/services/birthdayImageService';
import { useModalFocusTrap } from '@/hooks/useModalFocusTrap';

interface BirthdayVocaloid {
  name: string;
  color: string;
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

  if (!profile.imageUrl || imageFailed) {
    return (
      <span
        className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-[var(--card)] text-2xl font-black text-white shadow-md"
        style={{ backgroundColor: color }}
      >
        {initial}
      </span>
    );
  }

  return (
    <Image
      src={profile.imageUrl}
      alt=""
      width={160}
      height={160}
      className="h-20 w-20 rounded-full border-4 border-[var(--card)] object-cover object-top shadow-md"
      style={{ backgroundColor: color }}
      onError={() => setImageFailed(true)}
    />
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
        .map(({ vocaloid }) => ({ name: vocaloid.name, color: vocaloid.color }));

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
          {/* 아바타 영역: VocaDB 프로필 이미지, 없으면 DB 색상 원 */}
          <div aria-hidden className="mt-5 flex justify-center -space-x-3">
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