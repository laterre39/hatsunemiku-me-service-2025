const DEFAULT_ITEMS = [
  'HATSUNE MIKU','VOCALOID','39','MUSIC','VIRTUAL SINGER','SINCE 2007.08.31',
];

/**
 * 전광판 스트립. 대각 경계는 요소를 rotate하지 않고 clip-path polygon으로 만든다.
 * 이전 구조(rotate + mask-image + 애니메이션 자식)는 오프스크린 래스터가
 * 소수점 픽셀에서 재샘플링돼 대각선이 계단처럼 깨졌다. clip-path는
 * 회전 없는 요소의 경계를 브라우저가 직접 안티앨리어싱해 라이트/다크 모두 매끄럽다.
 *
 * 텍스트도 배경 경계와 같은 각도로 흐른다: 경계 상승폭을 100vw * tan(각도)로 잡아
 * 화면 폭과 무관하게 경계 기울기가 정확히 tilt 각도와 같아지고, 안쪽 트랙 래퍼를
 * 같은 각도로 rotate하면 텍스트가 경계와 평행하게 흐른다. 배경 경계 자체는
 * 회전 없는 부모의 clip-path라 여전히 매끄럽다.
 * tilt prop은 방향·각도를 결정한다 ('-rotate-[1.2deg]' = 우상향 1.2도).
 */
export function Marquee({
  items = DEFAULT_ITEMS, tilt = '-rotate-[1.2deg]', variant = 'mint', className = '',
}: {
  items?: string[]; tilt?: string; variant?: 'mint' | 'pink'; className?: string;
}) {
  const row = [...items, ...items, ...items];
  const tone = variant === 'mint'
    ? 'bg-[#39C5BB] text-[#04211e] dark:bg-[#177e75] dark:text-[#eafffb]'
    : 'bg-[#FF7BAC] text-[#2b0a18] dark:bg-[#a83a63] dark:text-[#fff0f6]';
  const rising = tilt.trim().startsWith('-');
  const angle = Number(tilt.match(/([\d.]+)deg/)?.[1] ?? 1);
  // 경계 상승폭 = 화면 폭 * tan(각도) → 경계 기울기 == 텍스트 회전 각도
  const rise = `calc(100vw * ${Math.tan((angle * Math.PI) / 180).toFixed(5)})`;
  const clip = rising
    ? `polygon(0 ${rise}, 100% 0, 100% calc(100% - ${rise}), 0 100%)`
    : `polygon(0 0, 100% ${rise}, 100% 100%, 0 calc(100% - ${rise}))`;
  return (
    <div aria-hidden style={{ clipPath: clip }}
      className={`marquee relative z-10 overflow-hidden py-6 ${tone} ${className}`}>
      {/* 회전한 텍스트가 양끝에서 모자라지 않도록 좌우로 넓혀 둔다.
          세로 패딩(py-6)이 경계와 텍스트 사이 간격을 일정하게 유지해 잘리지 않는다. */}
      <div className="-mx-[6%]"
        style={{ transform: `rotate(${rising ? -angle : angle}deg)` }}>
        <div className="marquee-track items-center gap-8 pr-8">
          {[0, 1].map((half) => (
            <div key={half} className="flex items-center gap-8">
              {row.map((item, i) => (
                <span key={`${half}-${i}`}
                  className="flex items-center gap-8 whitespace-nowrap text-[15px] font-black leading-none tracking-[0.14em]">
                  {item}
                  <span aria-hidden className="text-[13px] leading-none opacity-80">♪</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
