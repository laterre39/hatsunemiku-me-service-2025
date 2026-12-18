'use client';

import type { ReactNode } from 'react';
import { motion } from 'motion/react';
import { EASE_OUT } from './motion';

interface PageHeaderProps {
  /** 제목 위에 얹히는 대형 아웃라인 영문 워드마크 (예: MUSIC) */
  word: string;
  title: ReactNode;
  description?: ReactNode;
  headingLevel?: 1 | 2;
  /** 제목 행 오른쪽에 붙는 보조 정보 (예: 갤러리 개수) */
  aside?: ReactNode;
  className?: string;
  titleClassName?: string;
  descriptionClassName?: string;
}

/**
 * 서브페이지 공통 제목 형식.
 * 아웃라인 워드마크 아래에 민트 도트 + 제목이 살짝 겹치고 설명이 이어진다.
 * 긴 단어(FEATURED·PLAYLIST)는 모바일에서 넘치지 않게 한 단계 작게 잡는다.
 * 등장은 워드마크가 왼쪽에서 밀려 들어오고 제목·보조 정보가 뒤이어 떠오른다.
 * reduced-motion에서는 MotionProvider 설정으로 이동 없이 페이드만 남는다.
 */
export function PageHeader({
  word,
  title,
  description,
  headingLevel = 1,
  aside,
  className = 'mb-8 sm:mb-10',
  titleClassName = 'text-[var(--ink)]',
  descriptionClassName = 'mt-2 max-w-2xl text-sm leading-relaxed text-[var(--muted)]',
}: PageHeaderProps) {
  const Heading = headingLevel === 1 ? 'h1' : 'h2';
  const isLongWord = word.length >= 8;

  const heading = (
    <>
      <Heading className={`text-2xl font-extrabold tracking-tight sm:text-3xl ${titleClassName}`}>
        <span className="mr-2 inline-block h-3 w-3 rounded-full bg-miku-400 align-baseline" aria-hidden />
        {title}
      </Heading>
      {description && <p className={descriptionClassName}>{description}</p>}
    </>
  );

  const itemTransition = { duration: 0.45, ease: EASE_OUT };

  return (
    <motion.header
      className={`relative overflow-hidden ${className}`}
      initial="hidden"
      animate="visible"
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: 0.09 } },
      }}
    >
      <motion.span
        aria-hidden
        className={`outline-word pointer-events-none block whitespace-nowrap font-black uppercase sm:text-6xl lg:text-7xl ${
          isLongWord ? 'text-[11vw]' : 'text-[13vw]'
        }`}
        variants={{
          hidden: { opacity: 0, x: -28 },
          visible: { opacity: 1, x: 0, transition: itemTransition },
        }}
      >
        {word}
      </motion.span>
      {aside ? (
        <div
          className={`relative flex flex-wrap items-end justify-between gap-x-4 gap-y-2 sm:-mt-6 ${
            isLongWord ? '-mt-[4vw]' : '-mt-[4.5vw]'
          }`}
        >
          <motion.div
            variants={{
              hidden: { opacity: 0, y: 14 },
              visible: { opacity: 1, y: 0, transition: itemTransition },
            }}
          >
            {heading}
          </motion.div>
          <motion.div
            variants={{
              hidden: { opacity: 0, y: 14 },
              visible: { opacity: 1, y: 0, transition: itemTransition },
            }}
          >
            {aside}
          </motion.div>
        </div>
      ) : (
        <motion.div
          className={`relative sm:-mt-6 ${isLongWord ? '-mt-[4vw]' : '-mt-[4.5vw]'}`}
          variants={{
            hidden: { opacity: 0, y: 14 },
            visible: { opacity: 1, y: 0, transition: itemTransition },
          }}
        >
          {heading}
        </motion.div>
      )}
    </motion.header>
  );
}
