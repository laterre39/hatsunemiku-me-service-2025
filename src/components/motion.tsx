'use client';

/**
 * Motion 공용 래퍼와 프리셋.
 * - MotionProvider: reduced-motion 사용자에게 transform/layout 애니메이션을 끄고
 *   opacity 전환만 남긴다 (CSS 전역 규칙과 같은 기준).
 * - AnimatedOverlay: 모달 배경 페이드 + 패널 등장/퇴장 통일.
 *   모바일 바텀시트(sheet)는 아래에서 올라오고, 데스크톱에서는 살짝 떠오르며 커진다.
 * - ListTransition: 필터/페이지 전환 시 목록 페이드 + 8px 상승.
 *   첫 마운트(SSR 포함)에는 애니메이션 없이 그대로 보여준다.
 */

import { useEffect, useRef, useState, type ReactNode, type Ref } from 'react';
import { MotionConfig, motion } from 'motion/react';

export const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ duration: 0.28, ease: EASE_OUT }}
    >
      {children}
    </MotionConfig>
  );
}

function useMinWidth(query: string) {
  const [matches, setMatches] = useState(
    () =>
      typeof window !== 'undefined' && window.matchMedia(query).matches,
  );
  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setMatches(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [query]);
  return matches;
}

/**
 * 모달 오버레이. AnimatePresence 안에서 조건부 렌더링해야 퇴장 애니메이션이 동작한다.
 * 배경 클릭 닫기는 onBackdropClick, 패널 클릭은 전파를 막는다.
 * 포커스 트랩 ref는 배경(backdropRef) 또는 패널(panelRef) 중 기존 위치에 붙인다.
 */
export function AnimatedOverlay({
  onBackdropClick,
  backdropClassName,
  panelClassName,
  panelRole,
  panelAriaLabel,
  backdropRef,
  panelRef,
  variant = 'sheet',
  children,
}: {
  onBackdropClick?: () => void;
  backdropClassName: string;
  panelClassName: string;
  panelRole?: string;
  panelAriaLabel?: string;
  backdropRef?: Ref<HTMLDivElement>;
  panelRef?: Ref<HTMLDivElement>;
  /** sheet: 모바일 바텀시트/데스크톱 중앙, center: 항상 중앙 */
  variant?: 'sheet' | 'center';
  children: ReactNode;
}) {
  const isDesktop = useMinWidth('(min-width: 640px)');
  const panelInitial =
    variant === 'sheet' && !isDesktop
      ? { opacity: 0, y: 56 }
      : { opacity: 0, y: 14, scale: 0.98 };
  const panelExit =
    variant === 'sheet' && !isDesktop
      ? { opacity: 0, y: 40 }
      : { opacity: 0, y: 8, scale: 0.98 };

  return (
    <motion.div
      ref={backdropRef}
      className={backdropClassName}
      onClick={onBackdropClick}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
    >
      <motion.div
        ref={panelRef}
        role={panelRole}
        aria-modal={panelRole === 'dialog' ? true : undefined}
        aria-label={panelAriaLabel}
        className={panelClassName}
        onClick={(e) => e.stopPropagation()}
        initial={panelInitial}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={panelExit}
        transition={{ duration: 0.28, ease: EASE_OUT }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

/**
 * 목록 전환 래퍼. transitionKey가 바뀌면 자식이 다시 마운트되며 페이드인한다.
 * 첫 마운트에는 initial을 끄므로 SSR HTML에 숨김 스타일이 남지 않는다.
 */
export function ListTransition({
  transitionKey,
  className,
  children,
}: {
  transitionKey: string | number;
  className?: string;
  children: ReactNode;
}) {
  const isFirstMount = useRef(true);
  useEffect(() => {
    isFirstMount.current = false;
  }, []);

  return (
    <motion.div
      key={transitionKey}
      className={className}
      initial={isFirstMount.current ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: EASE_OUT }}
    >
      {children}
    </motion.div>
  );
}
