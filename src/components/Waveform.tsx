const BARS = [10, 18, 26, 14, 30, 20, 12, 24, 16, 28, 11, 19];

/** 오디오 파형 바. 추천곡 제목 행의 리듬 요소. */
export function Waveform({ className = '' }: { className?: string }) {
  return (
    <span aria-hidden className={`flex h-8 items-center gap-[3px] ${className}`}>
      {BARS.map((height, i) => (
        <span
          key={i}
          className="waveform-bar w-[3px] rounded-full bg-miku-400"
          style={{ height: `${height}px`, animationDelay: `${i * 0.12}s` }}
        />
      ))}
    </span>
  );
}
