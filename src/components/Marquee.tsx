import { characterColor } from './characterColors';

const DEFAULT_ITEMS = [
  'HATSUNE MIKU',
  'VOCALOID',
  '39',
  'MUSIC',
  'VIRTUAL SINGER',
  'SINCE 2007.08.31',
];

/**
 * 완만하게 기울인 마퀴 스트립. 장식 요소라 스크린리더에서는 숨긴다.
 * 대각 경계 계단 현상을 줄이기 위해 각도를 완화하고 GPU 레이어 +
 * 양끝 그라데이션 마스크로 가장자리를 부드럽게 페이드한다.
 */
export function Marquee({
  items = DEFAULT_ITEMS,
  tilt = '-rotate-[0.5deg]',
  className = '',
}: {
  items?: string[];
  tilt?: string;
  className?: string;
}) {
  const row = [...items, ...items, ...items];
  return (
    <div
      aria-hidden
      className={`marquee relative z-10 -mx-6 overflow-hidden border-y border-neutral-900 bg-neutral-900 py-2.5 text-white [backface-visibility:hidden] [mask-image:linear-gradient(to_right,transparent,black_4%,black_96%,transparent)] will-change-transform dark:border-[#2c2c2c] dark:bg-[#1c1c1c] ${tilt} ${className}`}
    >
      {/* 가장자리 그라데이션 */}
      <span className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-neutral-900 to-transparent dark:from-[#1c1c1c]" />
      <span className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-neutral-900 to-transparent dark:from-[#1c1c1c]" />
      <div className="marquee-track items-center gap-8 pr-8 will-change-transform">
        {[0, 1].map((half) => (
          <div key={half} className="flex items-center gap-8">
            {row.map((item, i) => (
              <span
                key={`${half}-${i}`}
                className="flex items-center gap-8 whitespace-nowrap text-sm font-extrabold tracking-[0.18em]"
              >
                {item}
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: characterColor(i) }}
                />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
