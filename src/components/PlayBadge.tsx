import { Play } from 'lucide-react';

/**
 * 사이트 공통 중앙 재생 버튼. 추천곡 슬라이드·랭킹·음악 카드가 같은 디자인을 쓴다.
 * 티켓 컨셉: 솔리드 미쿠 민트 원형 + 잉크 테두리 + 오프셋 그림자.
 * 라이트: 민트 배경 / 잉크(#111) 테두리 / 잉크 오프셋 그림자
 * 다크: 민트 배경 유지 / 검정 테두리 / 민트 오프셋 그림자로 어두운 썸네일 위에서도 또렷하게
 * 크기는 lg(64px, 추천곡 활성)와 md(44px, 그 외) 두 단계만 쓴다.
 */
export function PlayBadge({
  size = 'md',
  className = '',
}: {
  size?: 'lg' | 'md';
  className?: string;
}) {
  const box = size === 'lg' ? 'h-16 w-16' : 'h-11 w-11';
  const icon = size === 'lg' ? 'h-7 w-7' : 'h-5 w-5';
  const shadow =
    size === 'lg'
      ? 'shadow-[4px_4px_0_rgba(17,17,17,.9)] dark:shadow-[4px_4px_0_rgba(57,197,187,.45)]'
      : 'shadow-[3px_3px_0_rgba(17,17,17,.9)] dark:shadow-[3px_3px_0_rgba(57,197,187,.45)]';
  return (
    <span
      aria-hidden
      className={`flex items-center justify-center rounded-full border-[1.5px] border-ink-900 bg-miku-400 text-ink-900 transition-transform dark:border-black ${box} ${shadow} ${className}`}
    >
      <Play className={`${icon} ml-0.5 fill-current`} />
    </span>
  );
}
