"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import type { Swiper as SwiperType } from 'swiper';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import YouTube from 'react-youtube';
import type { VocaPick } from '@/services/pickService';
import { SectionHeader } from './SectionHeader';
import { PlayBadge } from './PlayBadge';
import { handleYouTubeThumbLoad, isYouTubePlaceholderThumb, youTubeHqThumbUrl } from '@/lib/youtubeThumbnail';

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

type MetaResult =
  | { status: 'ok'; meta: VideoMeta }
  | { status: 'unavailable' } // 삭제·비공개·잘못된 영상: 슬라이드에서 제외
  | { status: 'unknown' }; // 네트워크 오류 등 일시적 실패: 곡은 유지

/**
 * YouTube oEmbed로 곡 정보를 조회한다.
 * 삭제된 영상은 404, 비공개 영상은 401/403, 잘못된 영상 ID는 400으로 응답하므로
 * 이 경우만 'unavailable'로 판정한다. 그 외 실패(네트워크, 5xx, 타임아웃)는
 * 일시적 문제일 수 있어 곡을 버리지 않는다.
 */
async function fetchVideoMeta(videoId: string): Promise<MetaResult> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(
      `https://www.youtube.com/oembed?url=${encodeURIComponent(
        `https://www.youtube.com/watch?v=${videoId}`,
      )}&format=json`,
      { signal: controller.signal },
    );
    if (res.ok) {
      const data = await res.json();
      return { status: 'ok', meta: { title: data.title, author: data.author_name } };
    }
    if ([400, 401, 403, 404].includes(res.status)) return { status: 'unavailable' };
    return { status: 'unknown' };
  } catch {
    return { status: 'unknown' };
  } finally {
    clearTimeout(timer);
  }
}

const DISPLAY_COUNT = 10;
const VALIDATE_CONCURRENCY = 5;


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
  /* filter/mask까지 전환하면 전환 중 매 프레임 리페인트가 겹쳐 버벅인다.
     전환은 transform만, 어둡게는 정적 filter로 둔다. */
  transition: transform 0.55s cubic-bezier(0.22, 1, 0.36, 1);
  will-change: transform;
  backface-visibility: hidden;
}
.pick-coverflow .swiper-slide-prev,
.pick-coverflow .swiper-slide-next {
  filter: brightness(0.55) saturate(0.85);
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
    filter: brightness(0.8) saturate(0.95);
  }
  .pick-coverflow .swiper-slide-next:hover {
    transform: rotateY(-4deg) scale(0.91);
    filter: brightness(0.8) saturate(0.95);
  }
}
/* 앰비언트 배경 crossfade: opacity만 전환해 슬라이드 전환과 겹쳐도 버벅이지 않는다.
   blur 필터 자체는 애니메이션하지 않는다. */
@keyframes pick-ambient-in { from { opacity: 0; } to { opacity: 1; } }
.pick-ambient-in { animation: pick-ambient-in 0.7s ease both; will-change: opacity; }
@media (prefers-reduced-motion: reduce) {
  .pick-coverflow .swiper-slide { transition: none; }
  .pick-ambient-in { animation: none; }
}
`;

export function YouTubeSlider({ picks }: { picks: VocaPick[] }) {
  const fillRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const swiperRef = useRef<SwiperType | null>(null);
  const isHoveringRef = useRef(false);
  const isFocusedRef = useRef(false);
  const isPlayingRef = useRef(false);
  // 사용자가 직접 곡을 고르면(스와이프·화살표·세그먼트·옆 슬라이드 클릭)
  // 자동 전환을 완전히 중단한다. 다시 켜는 경로는 없고, 곡 목록이
  // 새로 선정될 때만 초기화된다. ref는 rAF 틱·slideChange 콜백용,
  // state는 세그먼트 표시와 틱 이펙트 중단용이다.
  const [autoplayStopped, setAutoplayStopped] = useState(false);
  const autoplayStoppedRef = useRef(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const activeIndexRef = useRef(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [metaMap, setMetaMap] = useState<Record<string, VideoMeta>>({});
  // 파사드: 중앙도 썸네일로 두고 클릭 시에만 iframe을 마운트한다.
  // 기존에는 전환 시작 순간 썸네일↔iframe이 교체되며 플레이어 로드가
  // 550ms 슬라이드 전환과 겹쳐 버벅였다.
  const [playingId, setPlayingId] = useState<number | null>(null);

  // 후보 풀 전체를 섞어 두고, oEmbed 검증으로 삭제·비공개 영상을 걸러내며
  // 순서대로 10개를 채운다. 검증 전에는 null(로딩 표시).
  const candidatePool = useMemo(() => {
    const seen = new Set<string>();
    return shuffleArray(picks).filter((pick) => {
      if (seen.has(pick.videoId)) return false;
      seen.add(pick.videoId);
      return true;
    });
  }, [picks]);
  const [validatedPicks, setValidatedPicks] = useState<VocaPick[] | null>(null);
  const requestedMetaRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    let cancelled = false;
    setValidatedPicks(null);
    setActiveIndex(0);
    activeIndexRef.current = 0;
    setPlayingId(null);
    isPlayingRef.current = false;
    autoplayStoppedRef.current = false;
    setAutoplayStopped(false);

    (async () => {
      const selected: VocaPick[] = [];
      const metas: Record<string, VideoMeta> = {};
      // 동시 요청을 제한하며 후보를 순서대로 검증해 10개가 차면 멈춘다.
      // 후보가 부족하면 검증된 만큼만 표시한다.
      for (
        let i = 0;
        i < candidatePool.length && selected.length < DISPLAY_COUNT;
        i += VALIDATE_CONCURRENCY
      ) {
        const batch = candidatePool.slice(i, i + VALIDATE_CONCURRENCY);
        const results = await Promise.all(batch.map((pick) => fetchVideoMeta(pick.videoId)));
        if (cancelled) return;
        batch.forEach((pick, j) => {
          const result = results[j];
          if (result.status === 'unavailable') return;
          if (selected.length >= DISPLAY_COUNT) return;
          selected.push(pick);
          if (result.status === 'ok') {
            metas[pick.videoId] = result.meta;
            requestedMetaRef.current.add(pick.videoId);
          }
          // 'unknown'은 requestedMetaRef에 넣지 않아 인접 슬라이드 조회에서 한 번 더 시도한다.
        });
      }
      if (cancelled) return;
      setMetaMap((prev) => ({ ...prev, ...metas }));
      setValidatedPicks(selected);
    })();

    return () => {
      cancelled = true;
    };
  }, [candidatePool]);

  const shuffledPicks = useMemo(() => validatedPicks ?? [], [validatedPicks]);
  const currentPick = shuffledPicks[activeIndex];
  const currentMeta = currentPick ? metaMap[currentPick.videoId] : undefined;

  // 앰비언트 배경: 현재 곡 썸네일을 블러해 섹션 배경으로 깐다.
  // 전환 시 이전 레이어 위에 새 레이어를 opacity로만 겹쳐 crossfade하고,
  // 끝나면 이전 레이어를 제거한다 (레이어는 최대 2장).
  const [bgLayers, setBgLayers] = useState<Array<{ key: number; videoId: string; animate: boolean }>>(
    () => (shuffledPicks[0] ? [{ key: 0, videoId: shuffledPicks[0].videoId, animate: false }] : []),
  );
  const bgKeyRef = useRef(0);
  useEffect(() => {
    const videoId = currentPick?.videoId;
    if (!videoId) return;
    setBgLayers((prev) => {
      if (prev[prev.length - 1]?.videoId === videoId) return prev;
      bgKeyRef.current += 1;
      return [...prev.slice(-1), { key: bgKeyRef.current, videoId, animate: true }];
    });
    const timer = setTimeout(() => {
      setBgLayers((prev) => (prev.length > 1 ? prev.slice(-1) : prev));
    }, 800);
    return () => clearTimeout(timer);
  }, [currentPick?.videoId]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // 썸네일 프리로드: 현재 곡과 양옆 곡만 미리 받아 초기 로딩을 가볍게 한다.
  // 전환할 때마다 다음 인접 곡이 새로 프리로드된다.
  useEffect(() => {
    const count = shuffledPicks.length;
    if (count === 0) return;
    [-1, 0, 1].forEach((offset) => {
      const pick = shuffledPicks[(activeIndex + offset + count) % count];
      const img = new Image();
      img.onload = () => {
        // maxres가 없으면 회색 플레이스홀더(120px)가 오므로 hq를 미리 받는다.
        if (isYouTubePlaceholderThumb(img)) img.src = youTubeHqThumbUrl(pick.videoId);
      };
      img.src = `https://i.ytimg.com/vi/${pick.videoId}/maxresdefault.jpg`;
    });
  }, [shuffledPicks, activeIndex]);

  // 곡 제목·아티스트는 선정 단계 검증에서 함께 받아 metaMap에 채워진다.
  // 검증 때 일시적 실패('unknown')로 메타가 없는 곡만 인접 슬라이드가 됐을 때 재조회한다.
  useEffect(() => {
    let cancelled = false;
    const count = shuffledPicks.length;
    if (count === 0) return;
    const targets = [-1, 0, 1].map(
      (offset) => shuffledPicks[(activeIndex + offset + count) % count],
    );
    targets.forEach((pick) => {
      if (requestedMetaRef.current.has(pick.videoId)) return;
      requestedMetaRef.current.add(pick.videoId);
      fetchVideoMeta(pick.videoId).then((result) => {
        if (cancelled || result.status !== 'ok') return;
        setMetaMap((prev) => ({ ...prev, [pick.videoId]: result.meta }));
      });
    });
    return () => {
      cancelled = true;
    };
  }, [shuffledPicks, activeIndex]);

  // 자동 전환: 마운트 즉시 시작하는 단일 rAF 클록.
  // 이전 구현은 slideChangeTransitionEnd를 기다리는 게이트가 있었는데,
  // 초기 slideChange(루프 초기화) 뒤에는 전환 종료 이벤트가 오지 않아
  // 타이머가 영원히 멈추는 버그가 있었다. 그래서 어떤 이벤트도 기다리지 않는다.
  const elapsedRef = useRef(0);
  const advancingRef = useRef(0); // slideNext 호출 시각 (중복 호출 방지용, 폴백으로 해제)
  const paintProgress = useCallback(() => {
    // 매 프레임 활성 세그먼트 하나만 갱신한다 (나머지는 slideChange 때 정리).
    // 자동 전환이 중단된 뒤에는 현재 세그먼트를 가득 채운 상태로 둔다.
    const el = fillRefs.current[activeIndexRef.current];
    if (el) {
      el.style.transform = `scaleX(${
        autoplayStoppedRef.current ? 1 : Math.min(elapsedRef.current / 5000, 1)
      })`;
    }
  }, []);
  useEffect(() => { paintProgress(); }, [activeIndex, paintProgress]);
  // 직접 조작 시 자동 전환 완전 중단. 틱 이펙트는 state 변화로 정리되고,
  // 그 사이 프레임이 끼어들지 않도록 ref도 함께 세운다.
  const stopAutoplay = useCallback(() => {
    if (autoplayStoppedRef.current) return;
    autoplayStoppedRef.current = true;
    setAutoplayStopped(true);
    elapsedRef.current = 0;
    paintProgress();
  }, [paintProgress]);
  useEffect(() => {
    if (reducedMotion || autoplayStopped || shuffledPicks.length <= 1) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const delta = Math.min(now - last, 100);
      last = now;
      // 전환 이벤트가 유실돼도 900ms 뒤에는 반드시 게이트를 푼다.
      if (advancingRef.current && now - advancingRef.current > 900) advancingRef.current = 0;
      const paused =
        autoplayStoppedRef.current ||
        isHoveringRef.current ||
        isFocusedRef.current ||
        isPlayingRef.current ||
        document.hidden;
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
  }, [reducedMotion, autoplayStopped, shuffledPicks.length, paintProgress]);

  const goTo = useCallback(
    (dir: 1 | -1) => {
      stopAutoplay();
      advancingRef.current = performance.now();
      if (dir === 1) swiperRef.current?.slideNext();
      else swiperRef.current?.slidePrev();
    },
    [stopAutoplay],
  );

  const opts = {
    playerVars: {
      autoplay: 1,
      controls: 1,
      modestbranding: 1,
      rel: 0,
      iv_load_policy: 3,
      origin: typeof window !== 'undefined' ? window.location.origin : 'https://vocaloid.me',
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
    setPlayingId(null);
    elapsedRef.current = 0;
    fillRefs.current.forEach((el, i) => {
      if (el) {
        el.style.transform = `scaleX(${
          i < swiper.realIndex || (autoplayStoppedRef.current && i === swiper.realIndex) ? 1 : 0
        })`;
      }
    });
    advancingRef.current = 0;
  }, []);

  // 삭제·비공개 영상을 걸러내는 검증 중: 실제 슬라이드와 같은 높이의 자리 표시로
  // 레이아웃이 흔들리지 않게 한다.
  if (validatedPicks === null && picks.length > 0) {
    return (
      <div className="relative isolate select-none" aria-busy="true">
        <div className="site-container relative pb-16 pt-12 md:pb-[4.5rem] md:pt-16">
          <SectionHeader word="PICK" title="오늘의 추천곡" description="커뮤니티에서 고른 추천 보카로 곡을 만나보세요" className="mb-5 min-w-0 sm:mb-6" />
          <div className="mx-auto mb-3.5 h-1 max-w-[44rem] rounded-full bg-[var(--segment-track)]" />
          <div className="py-4">
            <div className="mx-auto aspect-video w-[80%] animate-pulse rounded-2xl bg-neutral-200 dark:bg-neutral-800 sm:w-[84%] md:w-[68%]" />
          </div>
          <div className="mx-auto mt-4 min-h-[8.75rem] max-w-[44rem] sm:mt-5 sm:min-h-[10rem]" />
        </div>
      </div>
    );
  }

  if (shuffledPicks.length === 0) {
    return (
      <p className="site-container my-12 border-[1.5px] border-dashed border-neutral-300 py-16 text-center text-sm text-neutral-500 dark:border-[var(--line)] dark:text-neutral-400 md:my-16">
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
      {/* 앰비언트 배경: 현재 곡 썸네일 블러 + 테마 오버레이.
          라이트는 흰색을 강하게 덮어 옅은 틴트만, 다크는 검정을 덮어 깊은 톤으로.
          채도를 낮춰 글로우처럼 보이지 않게 하고, 하단은 페이지 배경색으로 녹인다. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        {bgLayers.map((layer) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={layer.key}
            src={`https://i.ytimg.com/vi/${layer.videoId}/maxresdefault.jpg`}
            onError={(e) => { const img = e.currentTarget; if (!img.src.includes('hqdefault')) img.src = `https://i.ytimg.com/vi/${layer.videoId}/hqdefault.jpg`; }}
            onLoad={(e) => handleYouTubeThumbLoad(e, layer.videoId)}
            alt=""
            draggable={false}
            className={`absolute inset-0 h-full w-full scale-125 object-cover blur-3xl saturate-[0.65] ${layer.animate ? 'pick-ambient-in' : ''}`}
          />
        ))}
        <div className="absolute inset-0 bg-white/[0.82] dark:bg-black/[0.72]" />
        <div className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[var(--bg)] to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent to-[var(--bg)]" />
      </div>
      <div className="site-container relative pb-16 pt-12 md:pb-[4.5rem] md:pt-16">
      {/* 제목: 다른 섹션과 동일한 SectionHeader + 카운터.
          이전·다음은 영상 위 호버 화살표로 옮겼다 (아래 커버플로우 영역). */}
      <div className="relative flex flex-wrap items-end justify-between gap-x-4">
        <SectionHeader word="PICK" title="오늘의 추천곡" description="커뮤니티에서 고른 추천 보카로 곡을 만나보세요" className="mb-5 min-w-0 sm:mb-6" />
        <span className="mb-5 text-sm font-semibold tabular-nums text-neutral-500 dark:text-neutral-400 sm:mb-6">
          {activeIndex + 1} / {shuffledPicks.length}
        </span>
      </div>

      {/* 스토리식 세그먼트 진행 바 (목업: 최대 44rem 중앙, 클릭 이동) */}
      {shuffledPicks.length > 1 && (
        <div className="relative z-10 mx-auto mb-3.5 flex max-w-[44rem] gap-1.5" role="group" aria-label="추천 영상 선택">
          {shuffledPicks.map((pick, i) => (
            <button key={pick.id} type="button" aria-label={`${i + 1}번째 추천곡으로 이동`}
              onClick={() => { stopAutoplay(); swiperRef.current?.slideToLoop(i); }}
              className="group -my-[18px] flex-1 py-[18px]">
              <span className="block h-1 overflow-hidden rounded-full bg-[var(--segment-track)] transition-colors group-hover:bg-[var(--segment-track-hover)]">
                <span ref={(el) => { fillRefs.current[i] = el; }}
                  className="block h-full w-full origin-left rounded-full bg-miku-400 will-change-transform"
                  style={{ transform: (reducedMotion || autoplayStopped) && i <= activeIndex ? 'scaleX(1)' : 'scaleX(0)' }} />
              </span>
            </button>
          ))}
        </div>
      )}

      {/* 커버플로우 플레이어: 중앙 영상 + 양옆 peek 썸네일.
          이전·다음 화살표는 마우스 기기에서 이 영역 호버 시에만 중앙 영상
          가장자리 안쪽에 나타난다. 터치 기기는 스와이프·peek 탭으로 이동. */}
      <div className="group/slider relative z-10 overflow-hidden py-4 [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)] md:[mask-image:linear-gradient(to_right,transparent,black_8.5%,black_91.5%,transparent)]">
        <Swiper
          onSwiper={(swiper) => {
            swiperRef.current = swiper;
          }}
          centeredSlides
          slidesPerView="auto"
          spaceBetween={14}
          breakpoints={{ 768: { spaceBetween: 28 } }}
          loopAdditionalSlides={2}
          speed={reducedMotion ? 0 : 550}
          preventClicks={false}
          preventClicksPropagation={false}
          loop={shuffledPicks.length > 1}
          onSlideChange={onSlideChange}
          // 스와이프·드래그로 슬라이더가 실제로 움직이기 시작하면 자동 전환 중단.
          // 단순 탭(중앙 재생 등)이나 세로 스크롤에서는 발생하지 않는다.
          onSliderMove={stopAutoplay}
          className="pick-coverflow"
        >
          {shuffledPicks.map((pick, i) => (
            <SwiperSlide key={pick.id} className="!w-[80%] sm:!w-[84%] md:!w-[68%]">
              {() => (
                  <button
                    type="button"
                    onClick={() => { if (i !== activeIndexRef.current) { stopAutoplay(); swiperRef.current?.slideToLoop(i); return; } isPlayingRef.current = true; setPlayingId(pick.id); }}
                    aria-label={i === activeIndex ? '추천 영상 재생' : `${i + 1}번째 추천곡으로 이동`}

                    className={`group relative block aspect-video w-full overflow-hidden rounded-2xl bg-black ${i === activeIndex ? 'shadow-[0_28px_52px_-28px_rgba(4,33,30,.6)] ring-[1.5px] ring-black/10 dark:shadow-[0_28px_52px_-24px_rgba(0,0,0,.9)]' : 'shadow-[0_14px_28px_-22px_rgba(4,33,30,.5)]'}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`https://i.ytimg.com/vi/${pick.videoId}/maxresdefault.jpg`}
                      onError={(e) => { const img = e.currentTarget; if (!img.src.includes('hqdefault')) img.src = `https://i.ytimg.com/vi/${pick.videoId}/hqdefault.jpg`; }}
                      onLoad={(e) => handleYouTubeThumbLoad(e, pick.videoId)}
                      alt=""
                      loading={
                        Math.min(
                          Math.abs(i - activeIndex),
                          shuffledPicks.length - Math.abs(i - activeIndex),
                        ) <= 1
                          ? 'eager'
                          : 'lazy'
                      }
                      decoding="async"
                      draggable={false}
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                    <span className="absolute inset-0 flex items-center justify-center">
                      {i === activeIndex ? (
                        <PlayBadge size="lg" className="group-hover:scale-105" />
                      ) : (
                        <PlayBadge size="md" className="scale-[0.92] opacity-75 group-hover:scale-100 group-hover:opacity-100" />
                      )}
                    </span>
                  </button>
              )}
            </SwiperSlide>
          ))}
        </Swiper>
        {/* 플레이어는 슬라이드 밖 오버레이로 띄운다. Swiper loop 복제 슬라이드는
            React 상태 변경이 반영되지 않아 슬라이드 안에 iframe을 넣으면
            중앙 복제본에서 재생이 시작되지 않는다. */}
        {playingId !== null && currentPick && playingId === currentPick.id && (
          <div className="absolute left-1/2 top-1/2 z-30 aspect-video w-[80%] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-2xl bg-black shadow-[0_28px_52px_-28px_rgba(4,33,30,.6)] ring-[1.5px] ring-black/10 dark:shadow-[0_28px_52px_-24px_rgba(0,0,0,.9)] sm:w-[84%] md:w-[68%]">
            <YouTube
              videoId={currentPick.videoId}
              opts={opts}
              iframeClassName="absolute inset-0 h-full w-full"
              onStateChange={onPlayerStateChange}
            />
          </div>
        )}
        {shuffledPicks.length > 1 && (
          <>
            {/* 중앙 영상 영역 바깥(peek 썸네일 위)에 배치해 재생 중에도 가려지지 않는다.
                숨은 동안에는 클릭도 막지 않는다. */}
            <button type="button" onClick={() => goTo(-1)} aria-label="이전 추천곡"
              className="absolute left-[max(0.5rem,calc(10%-3rem))] top-1/2 z-40 hidden h-11 w-11 -translate-x-1 -translate-y-1/2 scale-95 items-center justify-center text-[var(--arrow-ink)] opacity-0 drop-shadow-[0_2px_6px_rgba(255,255,255,.9)] dark:drop-shadow-[0_2px_6px_rgba(0,0,0,.8)] transition-all duration-200 [pointer-events:none] hover:text-miku-400 focus-visible:-translate-x-0 focus-visible:scale-100 focus-visible:opacity-100 focus-visible:[pointer-events:auto] group-hover/slider:-translate-x-0 group-hover/slider:scale-100 group-hover/slider:opacity-100 group-hover/slider:[pointer-events:auto] motion-reduce:transition-none sm:left-[max(0.5rem,calc(8%-3rem))] md:left-[calc(16%-3rem)] [@media(pointer:fine)]:flex">
              <ChevronLeft className="h-11 w-11" strokeWidth={2.6} aria-hidden />
            </button>
            <button type="button" onClick={() => goTo(1)} aria-label="다음 추천곡"
              className="absolute right-[max(0.5rem,calc(10%-3rem))] top-1/2 z-40 hidden h-11 w-11 -translate-y-1/2 translate-x-1 scale-95 items-center justify-center text-[var(--arrow-ink)] opacity-0 drop-shadow-[0_2px_6px_rgba(255,255,255,.9)] dark:drop-shadow-[0_2px_6px_rgba(0,0,0,.8)] transition-all duration-200 [pointer-events:none] hover:text-miku-400 focus-visible:translate-x-0 focus-visible:scale-100 focus-visible:opacity-100 focus-visible:[pointer-events:auto] group-hover/slider:translate-x-0 group-hover/slider:scale-100 group-hover/slider:opacity-100 group-hover/slider:[pointer-events:auto] motion-reduce:transition-none sm:right-[max(0.5rem,calc(8%-3rem))] md:right-[calc(16%-3rem)] [@media(pointer:fine)]:flex">
              <ChevronRight className="h-11 w-11" strokeWidth={2.6} aria-hidden />
            </button>
          </>
        )}
      </div>

      {/* 곡 정보: 줄별 min-h를 강제하면 짧은 줄 아래 빈 공간이 생겨 간격이 벌어져 보이므로,
          높이 예약은 컨테이너 min-h로만 하고 줄들은 작은 간격으로 상단 정렬해 붙인다. */}
      <div className="relative z-10 mx-auto mt-4 flex min-h-[8.75rem] max-w-[44rem] flex-col items-center px-1 text-center sm:mt-5 sm:min-h-[10rem]">
        <h3 className="line-clamp-2 text-[17px] font-extrabold leading-[1.35] tracking-[-0.02em] text-neutral-900 [word-break:keep-all] dark:text-neutral-50 sm:text-xl lg:text-[22px]">
          {currentMeta?.title ?? '추천곡'}
        </h3>
        <p className="mt-1 line-clamp-1 text-[13px] font-semibold leading-[1.45] text-neutral-500 dark:text-neutral-400 sm:text-sm">
          {currentMeta?.author ?? '\u00a0'}
        </p>
        <p className="mx-auto mt-2 line-clamp-2 max-w-[40rem] text-[13px] leading-[1.65] text-neutral-700 [word-break:keep-all] dark:text-neutral-300 sm:text-sm">
          {currentPick?.comment ?? '\u00a0'}
        </p>
        <p className="mt-1.5 text-[11px] leading-[1.4] tracking-wide text-neutral-400 dark:text-neutral-500 sm:text-xs">
          {currentMeta?.author ? `Music / Movie · ${currentMeta.author}` : 'YouTube에서 재생됩니다'}
        </p>
      </div>
      </div>
    </div>
  );
}
