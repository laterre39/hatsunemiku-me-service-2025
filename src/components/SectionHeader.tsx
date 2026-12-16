interface SectionHeaderProps {
  /** 배경 대형 아웃라인 영문 타이포 (예: RANKING) */
  word: string;
  title: string;
  description?: string;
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
      >
        {word}
      </span>
      <div className="relative -mt-[4vw] flex flex-wrap items-end gap-x-4 gap-y-1 sm:-mt-6">
        <h2
          className="text-2xl font-extrabold tracking-tight text-neutral-900 dark:text-neutral-50 sm:text-3xl"
        >
          <span className="mr-2 inline-block h-3 w-3 rounded-full bg-miku-400 align-baseline" aria-hidden />
          {title}
        </h2>
        {description && (
          <p
            className="pb-0.5 text-sm text-neutral-500 dark:text-neutral-400"
          >
            {description}
          </p>
        )}
      </div>
    </div>
  );
}
