const BARS: Array<[number, string]> = [
  [10,'#39C5BB'],[18,'#39C5BB'],[26,'#39C5BB'],[14,'#FF7BAC'],[22,'#39C5BB'],
  [12,'#F2C94C'],[20,'#39C5BB'],[16,'#6EA8FF'],[24,'#39C5BB'],[11,'#FF7BAC'],
  [19,'#39C5BB'],[13,'#39C5BB'],[21,'#39C5BB'],[9,'#F2C94C'],[15,'#39C5BB'],
];

/** 목업 .wave: 추천곡 섹션 하단의 파형 스트립 (캐릭터 컬러 믹스). */
export function Waveform({ className = '' }: { className?: string }) {
  return (
    <span aria-hidden className={`flex h-[26px] items-center gap-[3px] ${className}`}>
      {BARS.map(([height, color], i) => (
        <span key={i} className="waveform-bar w-[3px] rounded-[2px]"
          style={{ height: `${height}px`, backgroundColor: color, animationDelay: `${i * 70}ms` }} />
      ))}
    </span>
  );
}
