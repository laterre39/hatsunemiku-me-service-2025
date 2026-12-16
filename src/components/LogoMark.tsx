/**
 * 사이트 로고 마크: 피아노롤 노트 세 개가 재생 삼각형을 이루는 형태.
 * 민트 배지(#39C5BB) 위에 미쿠 퍼스널 컬러(잉크·화이트·핑크) 노트.
 * 파비콘(src/app/icon.svg)과 같은 형태를 쓴다.
 */
export function LogoMark({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 56 56" className={className} aria-hidden focusable="false">
      <rect width="56" height="56" rx="14" fill="#39C5BB" />
      <rect x="13" y="13" width="9" height="30" rx="4.5" fill="#111" />
      <rect x="25" y="18" width="9" height="20" rx="4.5" fill="#fff" />
      <rect x="37" y="23" width="9" height="10" rx="4.5" fill="#ff7bac" />
    </svg>
  );
}
