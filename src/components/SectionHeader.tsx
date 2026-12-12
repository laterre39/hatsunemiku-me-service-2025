interface SectionHeaderProps {
  /** 배경 대형 아웃라인 영문 타이포 (예: RANKING) */
  word: string;
  title: string;
  description?: string;
  /** 다크 밴드 위에서 사용할 때 */
  onDark?: boolean;
  className?: string;
}

/**
 * 에디토리얼 섹션 헤더.
 * 아웃라인 워터마크는 섹션 안에 contained 되도록 단어 길이에 맞춰 크기를 줄이고,
 * 한국어 제목은 워터마크 하단에만 살짝 겹쳐 가독성을 지킨다.
 */
export function SectionHeader({
  word,
  title,
  description,
  onDark = false,
  className = '',
}: SectionHeaderProps) {
  const sizeClass =
    word.length > 7
      ? 'text-[10.5vw]'
      : word.length > 5
        ? 'text-[12vw]'
        : 'text-[14vw]';
  return (
    <div className={`relative mb-8 overflow-hidden sm:mb-10 ${className}`}>
      <span
        aria-hidden
        className={`outline-word block whitespace-nowrap font-black uppercase sm:text-6xl lg:text-7xl ${sizeClass}`}
        style={
          onDark
            ? ({ '--outline-stroke': 'rgb(255 255 255 / 0.18)' } as React.CSSProperties)
            : undefined
        }
      >
        {word}
      </span>
      <div className="relative -mt-[4vw] flex flex-wrap items-end gap-x-4 gap-y-1 sm:-mt-6">
        <h2
          className={`text-2xl font-extrabold tracking-tight sm:text-3xl ${
            onDark ? 'text-white' : 'text-neutral-900 dark:text-neutral-50'
          }`}
        >
          <span className="mr-2 inline-block h-3 w-3 rounded-full bg-miku-400 align-baseline" aria-hidden />
          {title}
        </h2>
        {description && (
          <p
            className={`pb-0.5 text-sm ${
              onDark ? 'text-teal-100/70' : 'text-neutral-500 dark:text-neutral-400'
            }`}
          >
            {description}
          </p>
        )}
      </div>
    </div>
  );
}
