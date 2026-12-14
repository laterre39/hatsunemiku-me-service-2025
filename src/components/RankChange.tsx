/**
 * 순위 변동 작은 텍스트. 평면 순위 숫자 아래에 붙는다.
 * 상승 ▲ 민트, 하락 ▼ 핑크, 유지 –, 신규 NEW.
 * 변동 데이터가 없으면(rankChange null이고 신규도 아님) 아무것도 그리지 않는다.
 */
export function RankChange({
  rankChange,
  isNewEntry = false,
  onDark = false,
}: {
  rankChange?: number | null;
  isNewEntry?: boolean;
  onDark?: boolean;
}) {
  if (isNewEntry) {
    return (
      <span className="mt-1 block text-[11px] font-extrabold tracking-wide text-miku-600 dark:text-miku-400">
        NEW
      </span>
    );
  }
  if (rankChange === null || rankChange === undefined) return null;

  if (rankChange === 0) {
    return (
      <span
        className={`mt-1 block text-[11px] font-bold tabular-nums ${
          onDark ? 'text-teal-100/50' : 'text-neutral-400 dark:text-neutral-500'
        }`}
        aria-label="순위 유지"
      >
        –
      </span>
    );
  }

  const isUp = rankChange > 0;
  return (
    <span
      className={`mt-1 block text-[11px] font-bold tabular-nums ${
        isUp
          ? 'text-miku-600 dark:text-miku-400'
          : 'text-[#e0527f] dark:text-miku-pink'
      }`}
      aria-label={`순위 ${Math.abs(rankChange)}계단 ${isUp ? '상승' : '하락'}`}
    >
      {isUp ? '▲' : '▼'}
      {Math.abs(rankChange)}
    </span>
  );
}
