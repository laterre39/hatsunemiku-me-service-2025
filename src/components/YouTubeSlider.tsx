"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import type { Swiper as SwiperType } from 'swiper';
import { ChevronLeft, ChevronRight, Play } from 'lucide-react';
import YouTube from 'react-youtube';
import type { VocaPick } from '@/services/pickService';
import { Waveform } from './Waveform';

import 'swiper/css';

function shuffleArray<T>(array: T[]): T[] {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
}

interface VideoMeta {
  title: string;
  author: string;
}

/** 피아노롤 위 노트 블록 (장식) */
const NOTE_BLOCKS = [
  { left: '8%', top: '78%', width: '7%', color: '#D64541' },
  { left: '88%', top: '82%', width: '7%', color: '#39C5BB' },
  { left: '4%', top: '90%', width: '5%', color: '#F5C518' },
  { left: '92%', top: '70%', width: '5%', color: '#FF7BAC' },
];

/**
 * 커버플로우/peek 슬라이드 스타일.
 * globals.css를 건드리지 않도록 컴포넌트 스코프 <style>로 Swiper 클래스만 조정한다.
 * 중앙 슬라이드는 그대로, 양옆 슬라이드는 기울기·축소·어둡게·블러 + 바깥 가장자리 페이드.
 */
const COVERFLOW_CSS = `
.pick-coverflow { overflow: visible; }
.pick-coverflow .swiper-wrapper { align-items: center; }
.pick-coverflow .swiper-slide-active { z-index: 2; }
.pick-coverflow .swiper-slide-prev,
.pick-coverflow .swiper-slide-next { z-index: 1; }
.pick-coverflow .swiper-slide {
  transition: transform 0.55s cubic-bezier(0.22, 1, 0.36, 1), filter 0.55s ease, opacity 0.55s ease;
  will-change: transform, filter;
}
.pick-coverflow .swiper-slide-prev,
.pick-coverflow .swiper-slide-next {
  filter: brightness(0.65) blur(1px);
  cursor: pointer;
}
.pick-coverflow .swiper-slide-prev {
  transform: rotate(-6deg) scale(0.9);
  -webkit-mask-image: linear-gradient(to right, transparent 0, black 18%);
  mask-image: linear-gradient(to right, transparent 0, black 18%);
}
.pick-coverflow .swiper-slide-next {
  transform: rotate(6deg) scale(0.9);
  -webkit-mask-image: linear-gradient(to left, transparent 0, black 18%);
  mask-image: linear-gradient(to left, transparent 0, black 18%);
}
@media (min-width: 768px) {
  .pick-coverflow .swiper-slide-prev { transform: rotate(-7deg) scale(0.88); }
  .pick-coverflow .swiper-slide-next { transform: rotate(7deg) scale(0.88); }
}
@media (hover: hover) and (min-width: 768px) {
  .pick-coverflow .swiper-slide-prev:hover {
    transform: rotate(-3deg) scale(0.94);
    filter: brightness(0.9) blur(0);
  }
  .pick-coverflow .swiper-slide-next:hover {
    transform: rotate(3deg) scale(0.94);
    filter: brightness(0.9) blur(0);
  }
}
@media (prefers-reduced-motion: reduce) {
  .pick-coverflow .swiper-slide { transition: none; }
}
`;

export function YouTubeSlider({ picks }: { picks: VocaPick[] }) {
  const progressRef = useRef<HTMLDivElement>(null);
  const swiperRef = useRef<SwiperType | null>(null);
  const isHoveringRef = useRef(false);
  const isFocusedRef = useRef(false);
  const isPlayingRef = useRef(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [metaMap, setMetaMap] = useState<Record<string, VideoMeta>>({});

  const shuffledPicks = useMemo(() => shuffleArray(picks).slice(0, 10), [picks]);
  const currentPick = shuffledPicks[activeIndex];
  const currentMeta = currentPick ? metaMap[currentPick.videoId] : undefined;

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // 곡 제목·아티스트는 YouTube oEmbed로 조회한다 (실패 시 코멘트만 표시).
  useEffect(() => {
    let cancelled = false;
    shuffledPicks.forEach((pick) => {
      if (metaMap[pick.videoId]) return;
      fetch(
        `https://www.youtube.com/oembed?url=${encodeURIComponent(
          `https://www.youtube.com/watch?v=${pick.videoId}`,
        )}&format=json`,
      )
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (cancelled || !data) return;
          setMetaMap((prev) => ({
            ...prev,
            [pick.videoId]: { title: data.title, author: data.author_name },
          }));
        })
        .catch(() => undefined);
    });
    return () => {
      cancelled = true;
    };
    // metaMap은 캐시 확인용이라 의존성에서 제외한다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shuffledPicks]);

  // 자동 전환은 Swiper Autoplay 대신 자체 타이머로 구동한다.
  // 세그먼트 진행 바와 카운터가 같은 activeIndex/경과 시간을 공유해 어긋나지 않는다.
  const elapsedRef = useRef(0);
  const transitioningRef = useRef(false);
  useEffect(() => {
    if (reducedMotion || shuffledPicks.length <= 1) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const delta = Math.min(now - last, 100);
      last = now;
      const paused =
        isHoveringRef.current || isFocusedRef.current || isPlayingRef.current;
      // 전환 애니메이션 중에는 타이머를 멈춰 바가 버벅이며 다시 시작하지 않게 한다.
      if (!paused && !transitioningRef.current) {
        elapsedRef.current += delta;
        if (elapsedRef.current >= 5000) {
          elapsedRef.current = 5000;
          transitioningRef.current = true;
          swiperRef.current?.slideNext();
        } else if (progressRef.current) {
          progressRef.current.style.transform = `scaleX(${elapsedRef.current / 5000})`;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reducedMotion, shuffledPicks.length]);

  const opts = {
    playerVars: {
      autoplay: 0,
      controls: 1,
      modestbranding: 1,
      rel: 0,
      iv_load_policy: 3,
      origin: typeof window !== 'undefined' ? window.location.origin : 'https://hatsunemiku.me',
    },
  };

  const onPlayerStateChange = useCallback(
    (event: { data: number }) => {
      // 1: 재생 중, 2: 일시정지, 0: 종료. 재생 중에는 자동 전환을 멈춘다.
      isPlayingRef.current = event.data === 1;
    },
    [],
  );

  const onSlideChange = useCallback((swiper: SwiperType) => {
    // 루프 복제 슬라이드에서도 realIndex가 실제 곡 인덱스다.
    setActiveIndex(swiper.realIndex);
    // 중앙이 아닌 슬라이드는 썸네일로 교체되므로 재생은 자동으로 중단된다.
    isPlayingRef.current = false;
    transitioningRef.current = true;
    elapsedRef.current = 0;
    if (progressRef.current) {
      progressRef.current.style.transform = 'scaleX(0)';
    }
  }, []);

  const onTransitionEnd = useCallback(() => {
    // 전환이 끝난 뒤에야 5초 타이머를 한 번만 시작한다.
    transitioningRef.current = false;
    elapsedRef.current = 0;
    if (progressRef.current) {
      progressRef.current.style.transform = 'scaleX(0)';
    }
  }, []);

  if (shuffledPicks.length === 0) {
    return (
      <p className="border border-dashed border-neutral-300 py-16 text-center text-sm text-neutral-500 dark:border-[#2c2c2c] dark:text-neutral-400">
        아직 등록된 추천곡이 없습니다.
      </p>
    );
  }

  return (
    <div
      className="relative select-none"
      onMouseEnter={() => {
        isHoveringRef.current = true;
      }}
      onMouseLeave={() => {
        isHoveringRef.current = false;
      }}
      onFocus={() => {
        isFocusedRef.current = true;
      }}
      onBlur={() => {
        isFocusedRef.current = false;
      }}
    >
      <style>{COVERFLOW_CSS}</style>

      {/* 피아노롤 노트 블록 */}
      <div aria-hidden className="pointer-events-none absolute inset-0 hidden lg:block">
        {NOTE_BLOCKS.map((note, i) => (
          <span
            key={i}
            className="absolute h-3 rounded-[3px] opacity-25 dark:opacity-35"
            style={{
              left: note.left,
              top: note.top,
              width: note.width,
              backgroundColor: note.color,
            }}
          />
        ))}
      </div>

      {/* 제목 행 + 카운터/이전·다음 */}
      <div className="relative mb-5 flex flex-wrap items-end justify-between gap-3">
        <div className="flex items-center gap-4">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-neutral-900 dark:text-neutral-50 sm:text-3xl">
              오늘의 추천곡
            </h2>
            <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
              커뮤니티 추천으로 선정한 보컬로이드 뮤직비디오
            </p>
          </div>
          <Waveform className="hidden sm:flex" />
        </div>
        <div className="flex items-center gap-2">
          <span className="mr-1 text-sm font-semibold tabular-nums text-neutral-500 dark:text-neutral-400">
            {activeIndex + 1} / {shuffledPicks.length}
          </span>
          <button
            type="button"
            onClick={() => swiperRef.current?.slidePrev()}
            aria-label="이전 추천곡"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-neutral-300 text-neutral-700 transition-colors hover:border-[#39C5BB] hover:text-[#1f7a73] dark:border-[#2c2c2c] dark:text-neutral-200 dark:hover:text-[#39C5BB]"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => swiperRef.current?.slideNext()}
            aria-label="다음 추천곡"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-neutral-300 text-neutral-700 transition-colors hover:border-[#39C5BB] hover:text-[#1f7a73] dark:border-[#2c2c2c] dark:text-neutral-200 dark:hover:text-[#39C5BB]"
          >
            <ChevronRight className="h-5 w-5" aria-hidden />
          </button>
        </div>
      </div>

      {/* 스토리식 세그먼트 진행 바 */}
      {shuffledPicks.length > 1 && (
        <div aria-hidden className="relative mb-4 flex gap-1.5">
          {shuffledPicks.map((pick, i) => (
            <div
              key={pick.id}
              className="h-[3px] flex-1 overflow-hidden rounded-full bg-neutral-200 dark:bg-[#2c2c2c]"
            >
              {i < activeIndex && <div className="h-full w-full bg-[#39C5BB]" />}
              {i === activeIndex &&
                (reducedMotion ? (
                  <div className="h-full w-full bg-[#39C5BB]" />
                ) : (
                  <div
                    ref={progressRef}
                    className="h-full w-full origin-left bg-[#39C5BB] will-change-transform"
                    style={{ transform: 'scaleX(0)' }}
                  />
                ))}
            </div>
          ))}
        </div>
      )}

      {/* 커버플로우 플레이어: 중앙 영상 + 양옆 peek 썸네일 */}
      <div className="relative overflow-hidden py-3 [mask-image:linear-gradient(to_right,transparent,black_1%,black_99%,transparent)]">
        <Swiper
          onSwiper={(swiper) => {
            swiperRef.current = swiper;
          }}
          centeredSlides
          slidesPerView="auto"
          spaceBetween={12}
          breakpoints={{ 768: { spaceBetween: 24 } }}
          speed={reducedMotion ? 0 : 550}
          slideToClickedSlide
          loop={shuffledPicks.length > 1}
          onSlideChange={onSlideChange}
          onSlideChangeTransitionEnd={onTransitionEnd}
          className="pick-coverflow"
        >
          {shuffledPicks.map((pick) => (
            <SwiperSlide key={pick.id} className="!w-[82%] sm:!w-[86%] md:!w-[72%]">
              {({ isActive }) =>
                isActive ? (
                  <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black">
                    <YouTube
                      videoId={pick.videoId}
                      opts={opts}
                      iframeClassName="absolute inset-0 h-full w-full"
                      onStateChange={onPlayerStateChange}
                    />
                  </div>
                ) : (
                  <div
                    className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black"
                    aria-hidden
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`https://i.ytimg.com/vi/${pick.videoId}/hqdefault.jpg`}
                      alt=""
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                    <span className="absolute inset-0 flex items-center justify-center">
                      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-black/55 text-white">
                        <Play className="ml-0.5 h-5 w-5 fill-current" />
                      </span>
                    </span>
                  </div>
                )
              }
            </SwiperSlide>
          ))}
        </Swiper>
      </div>

      {/* 곡 정보: 중앙 정렬 */}
      <div className="relative mt-4 text-center">
        <h3 className="text-lg font-bold leading-snug text-neutral-900 dark:text-neutral-50 sm:text-xl">
          {currentMeta?.title ?? '추천곡'}
        </h3>
        {currentMeta?.author && (
          <p className="mt-0.5 text-sm font-medium text-neutral-500 dark:text-neutral-400">
            {currentMeta.author}
          </p>
        )}
        {currentPick?.comment && (
          <p className="mx-auto mt-2 max-w-3xl text-[15px] leading-relaxed text-neutral-600 dark:text-neutral-300">
            {currentPick.comment}
          </p>
        )}
        <p className="mt-2 text-xs tracking-wide text-neutral-400 dark:text-neutral-500">
          {currentMeta?.author
            ? `Music / Movie · ${currentMeta.author}`
            : 'YouTube에서 재생됩니다'}
        </p>
      </div>
    </div>
  );
}
