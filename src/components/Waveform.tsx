const BARS = [8, 14, 20, 11, 23, 15, 9, 18, 12, 21, 8, 14];

/** 오디오 파형 바. 추천곡 제목 행의 리듬 요소. */
export function Waveform({ className = '' }: { className?: string }) {
  return (
    <span aria-hidden className={`flex h-6 items-center gap-[3px] ${className}`}>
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
