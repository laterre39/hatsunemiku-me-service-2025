const DEFAULT_ITEMS = [
  'HATSUNE MIKU',
  'VOCALOID',
  '39',
  'MUSIC',
  'VIRTUAL SINGER',
  'SINCE 2007.08.31',
];

/**
 * 완만하게 기울인 마퀴 스트립 (목업 .marquee / .marquee.ink).
 * variant='mint': 미쿠 민트 배경, variant='pink': 미쿠 핑크 배경.
 * 두 색 모두 밝아 라이트·다크 공통으로 짙은 텍스트(#04211e / 핑크는 #2b0a18)를 쓴다.
 * 다크모드에서는 배경을 한 단계 깊게 해 눈부심을 줄이고 텍스트는 밝게 뒤집는다.
 */
export function Marquee({
  items = DEFAULT_ITEMS,
  tilt = '-rotate-[0.7deg]',
  variant = 'mint',
  className = '',
}: {
  items?: string[];
  tilt?: string;
  variant?: 'mint' | 'pink';
  className?: string;
}) {
  const row = [...items, ...items, ...items];
  const tone =
    variant === 'mint'
      ? 'border-[rgba(4,33,30,.94)] bg-[#39C5BB] text-[#04211e] dark:border-[#0b3f3a] dark:bg-[#14554f] dark:text-[#d9f6f3]'
      : 'border-[rgba(43,10,24,.94)] bg-[#FF7BAC] text-[#2b0a18] dark:border-[#4a1628] dark:bg-[#6e2743] dark:text-[#ffe3ee]';
  const edge =
    variant === 'mint'
      ? 'from-[rgba(4,33,30,.32)] dark:from-[rgba(0,0,0,.35)]'
      : 'from-[rgba(43,10,24,.32)] dark:from-[rgba(0,0,0,.35)]';
  return (
    <div
      aria-hidden
      className={`marquee relative z-10 -mx-6 overflow-hidden border-y-2 py-2.5 [backface-visibility:hidden] [mask-image:linear-gradient(to_right,transparent,black_4%,black_96%,transparent)] will-change-transform ${tone} ${tilt} ${className}`}
    >
      <span className={`pointer-events-none absolute inset-x-0 top-0 z-10 h-[3px] bg-gradient-to-b to-transparent ${edge}`} />
      <span className={`pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[3px] bg-gradient-to-t to-transparent ${edge}`} />
      <div className="marquee-track items-center gap-8 pr-8 will-change-transform">
        {[0, 1].map((half) => (
          <div key={half} className="flex items-center gap-8">
            {row.map((item, i) => (
              <span
                key={`${half}-${i}`}
                className="flex items-center gap-8 whitespace-nowrap text-[15px] font-black tracking-[0.14em]"
              >
                {item}
                <span aria-hidden className="text-[13px] leading-none opacity-80">♪</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
