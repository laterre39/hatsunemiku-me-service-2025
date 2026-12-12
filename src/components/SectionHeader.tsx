interface SectionHeaderProps {
  /** 배경 대형 아웃라인 영문 타이포 (예: RANKING) */
  word: string;
  title: string;
  description?: string;
  /** 다크 밴드 위에서 사용할 때 */
  onDark?: boolean;
}

/**
 * 에디토리얼 섹션 헤더.
 * 큰 아웃라인 영문 타이포 위에 한국어 제목을 겹친다.
 */
export function SectionHeader({
  word,
  title,
  description,
  onDark = false,
}: SectionHeaderProps) {
  return (
    <div className="relative mb-8 sm:mb-10">
      <span
        aria-hidden
        className="outline-word block text-[17vw] font-black uppercase sm:text-7xl lg:text-8xl"
        style={
          onDark
            ? ({ '--outline-stroke': 'rgb(255 255 255 / 0.22)' } as React.CSSProperties)
            : undefined
        }
      >
        {word}
      </span>
      <div className="relative -mt-[7vw] flex flex-wrap items-end gap-x-4 gap-y-1 sm:-mt-9">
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
