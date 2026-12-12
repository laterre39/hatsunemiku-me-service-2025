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
.pick-coverflow { overflow: visible; perspective: 1200px; }
.pick-coverflow .swiper-wrapper { align-items: center; }
.pick-coverflow .swiper-slide-active { z-index: 2; }
.pick-coverflow .swiper-slide-prev,
.pick-coverflow .swiper-slide-next { z-index: 1; }
.pick-coverflow .swiper-slide-prev { transform-origin: right center; }
.pick-coverflow .swiper-slide-next { transform-origin: left center; }
.pick-coverflow .swiper-slide {
  transition: transform 0.55s cubic-bezier(0.22, 1, 0.36, 1), filter 0.55s ease, opacity 0.55s ease;
  will-change: transform, filter;
}
.pick-coverflow .swiper-slide-prev,
.pick-coverflow .swiper-slide-next {
  filter: brightness(0.55) saturate(0.85) blur(1.5px);
  cursor: pointer;
}
.pick-coverflow .swiper-slide-prev {
  transform: rotateY(6deg) scale(0.9);
  -webkit-mask-image: linear-gradient(to right, transparent 0, black 22%);
  mask-image: linear-gradient(to right, transparent 0, black 22%);
}
.pick-coverflow .swiper-slide-next {
  transform: rotateY(-6deg) scale(0.9);
  -webkit-mask-image: linear-gradient(to left, transparent 0, black 22%);
  mask-image: linear-gradient(to left, transparent 0, black 22%);
}
@media (min-width: 768px) {
  .pick-coverflow .swiper-slide-prev { transform: rotateY(7deg) scale(0.88); }
  .pick-coverflow .swiper-slide-next { transform: rotateY(-7deg) scale(0.88); }
}
@media (hover: hover) and (min-width: 768px) {
  .pick-coverflow .swiper-slide-prev:hover {
    transform: rotateY(4deg) scale(0.91);
    filter: brightness(0.8) saturate(0.95) blur(0);
  }
  .pick-coverflow .swiper-slide-next:hover {
    transform: rotateY(-4deg) scale(0.91);
    filter: brightness(0.8) saturate(0.95) blur(0);
  }
}
@media (prefers-reduced-motion: reduce) {
  .pick-coverflow .swiper-slide { transition: none; }
}
`;

export function YouTubeSlider({ picks }: { picks: VocaPick[] }) {
  const fillRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const swiperRef = useRef<SwiperType | null>(null);
  const isHoveringRef = useRef(false);
  const isFocusedRef = useRef(false);
  const isPlayingRef = useRef(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const activeIndexRef = useRef(0);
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

  // 자동 전환: 마운트 즉시 시작하는 단일 rAF 클록.
  // 이전 구현은 slideChangeTransitionEnd를 기다리는 게이트가 있었는데,
  // 초기 slideChange(루프 초기화) 뒤에는 전환 종료 이벤트가 오지 않아
  // 타이머가 영원히 멈추는 버그가 있었다. 그래서 어떤 이벤트도 기다리지 않는다.
  const elapsedRef = useRef(0);
  const advancingRef = useRef(0); // slideNext 호출 시각 (중복 호출 방지용, 폴백으로 해제)
  const paintProgress = useCallback(() => {
    const active = activeIndexRef.current;
    fillRefs.current.forEach((el, i) => {
      if (!el) return;
      const v = i < active ? 1 : i > active ? 0 : Math.min(elapsedRef.current / 5000, 1);
      el.style.transform = `scaleX(${v})`;
    });
  }, []);
  useEffect(() => { paintProgress(); }, [activeIndex, paintProgress]);
  useEffect(() => {
    if (reducedMotion || shuffledPicks.length <= 1) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const delta = Math.min(now - last, 100);
      last = now;
      // 전환 이벤트가 유실돼도 900ms 뒤에는 반드시 게이트를 푼다.
      if (advancingRef.current && now - advancingRef.current > 900) advancingRef.current = 0;
      const paused =
        isHoveringRef.current || isFocusedRef.current || isPlayingRef.current || document.hidden;
      if (!paused && !advancingRef.current) {
        elapsedRef.current += delta;
        if (elapsedRef.current >= 5000) {
          elapsedRef.current = 0;
          advancingRef.current = now;
          paintProgress();
          swiperRef.current?.slideNext();
        } else {
          paintProgress();
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reducedMotion, shuffledPicks.length, paintProgress]);

  const goTo = useCallback((dir: 1 | -1) => {
    elapsedRef.current = 0;
    advancingRef.current = performance.now();
    if (dir === 1) swiperRef.current?.slideNext();
    else swiperRef.current?.slidePrev();
  }, []);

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
    activeIndexRef.current = swiper.realIndex;
    setActiveIndex(swiper.realIndex);
    isPlayingRef.current = false;
    elapsedRef.current = 0;
    advancingRef.current = 0;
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
      className="relative isolate select-none"
      onMouseEnter={() => {
        isHoveringRef.current = true;
      }}
      onMouseLeave={() => {
        isHoveringRef.current = false;
      }}
      onFocus={() => {
        isFocusedRef.current = true;
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) isFocusedRef.current = false;
      }}
    >
      <style>{COVERFLOW_CSS}</style>
      {/* PICK 아웃라인 워터마크: 제목 우측·플레이어 상단 뒤에 보이게 위로 배치 (세그먼트 바와 겹치지 않음) */}
      <span aria-hidden className="outline-word pointer-events-none absolute -right-1 top-10 z-0 hidden select-none text-[6.5rem] font-black uppercase leading-none tracking-[-0.05em] opacity-80 sm:block lg:top-12 lg:text-[8.5rem]">PICK</span>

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
        <div>
          <div className="flex items-center gap-3.5">
            <h2 className="text-2xl font-extrabold leading-none tracking-tight text-neutral-900 dark:text-neutral-50 sm:text-3xl">
              오늘의 추천곡
            </h2>
            <Waveform className="hidden translate-y-px sm:flex" />
          </div>
          <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">
            커뮤니티 추천으로 선정한 보컬로이드 뮤직비디오
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="mr-1 text-sm font-semibold tabular-nums text-neutral-500 dark:text-neutral-400">
            {activeIndex + 1} / {shuffledPicks.length}
          </span>
          <button
            type="button"
            onClick={() => goTo(-1)}
            aria-label="이전 추천곡"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-neutral-300 text-neutral-700 transition-colors hover:border-[#39C5BB] hover:text-[#1f7a73] dark:border-[#2c2c2c] dark:text-neutral-200 dark:hover:text-[#39C5BB]"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => goTo(1)}
            aria-label="다음 추천곡"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-neutral-300 text-neutral-700 transition-colors hover:border-[#39C5BB] hover:text-[#1f7a73] dark:border-[#2c2c2c] dark:text-neutral-200 dark:hover:text-[#39C5BB]"
          >
            <ChevronRight className="h-5 w-5" aria-hidden />
          </button>
        </div>
      </div>

      {/* 스토리식 세그먼트 진행 바 (목업: 최대 44rem 중앙, 클릭 이동) */}
      {shuffledPicks.length > 1 && (
        <div className="relative z-10 mx-auto mb-3.5 flex max-w-[44rem] gap-1.5" role="group" aria-label="추천 영상 선택">
          {shuffledPicks.map((pick, i) => (
            <button key={pick.id} type="button" aria-label={`${i + 1}번째 추천곡으로 이동`}
              onClick={() => { elapsedRef.current = 0; swiperRef.current?.slideToLoop(i); }}
              className="group flex-1 py-2.5 -my-2.5">
              <span className="block h-1 overflow-hidden rounded-full bg-neutral-300/70 transition-colors group-hover:bg-neutral-300 dark:bg-[#2c2c2c] dark:group-hover:bg-[#3a3a3a]">
                <span ref={(el) => { fillRefs.current[i] = el; }}
                  className="block h-full w-full origin-left rounded-full bg-[#39C5BB] will-change-transform"
                  style={{ transform: reducedMotion && i <= activeIndex ? 'scaleX(1)' : 'scaleX(0)' }} />
              </span>
            </button>
          ))}
        </div>
      )}

      {/* 커버플로우 플레이어: 중앙 영상 + 양옆 peek 썸네일 */}
      <div className="relative z-10 overflow-hidden py-4 [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)] md:[mask-image:linear-gradient(to_right,transparent,black_8.5%,black_91.5%,transparent)]">
        <Swiper
          onSwiper={(swiper) => {
            swiperRef.current = swiper;
          }}
          centeredSlides
          slidesPerView="auto"
          spaceBetween={14}
          breakpoints={{ 768: { spaceBetween: 28 } }}
          loopAdditionalSlides={2}
          watchSlidesProgress
          speed={reducedMotion ? 0 : 550}
          slideToClickedSlide
          loop={shuffledPicks.length > 1}
          onSlideChange={onSlideChange}
          className="pick-coverflow"
        >
          {shuffledPicks.map((pick) => (
            <SwiperSlide key={pick.id} className="!w-[80%] sm:!w-[84%] md:!w-[68%]">
              {({ isActive }) =>
                isActive ? (
                  <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black shadow-[0_28px_52px_-28px_rgba(4,33,30,.6)] ring-1 ring-black/10 dark:shadow-[0_28px_52px_-24px_rgba(0,0,0,.9)]">
                    <YouTube
                      videoId={pick.videoId}
                      opts={opts}
                      iframeClassName="absolute inset-0 h-full w-full"
                      onStateChange={onPlayerStateChange}
                    />
                  </div>
                ) : (
                  <div
                    className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black shadow-[0_14px_28px_-22px_rgba(4,33,30,.5)]"
                    aria-hidden
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`https://i.ytimg.com/vi/${pick.videoId}/maxresdefault.jpg`}
                      onError={(e) => { const img = e.currentTarget; if (!img.src.includes('hqdefault')) img.src = `https://i.ytimg.com/vi/${pick.videoId}/hqdefault.jpg`; }}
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
      <div className="relative z-10 mx-auto mt-[1.375rem] max-w-[44rem] text-center">
        <h3 className="text-[1.3125rem] font-extrabold leading-[1.4] tracking-[-0.025em] text-neutral-900 [word-break:keep-all] dark:text-neutral-50 md:text-2xl">
          {currentMeta?.title ?? '추천곡'}
        </h3>
        {currentMeta?.author && (
          <p className="mt-1.5 text-[13.5px] font-extrabold text-[#0b6e66] dark:text-[#39C5BB]">
            {currentMeta.author}
          </p>
        )}
        {currentPick?.comment && (
          <p className="mx-auto mt-3 max-w-[46rem] text-[15px] leading-[1.75] text-[#333] [word-break:keep-all] dark:text-[#e5e5e5]">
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
