/**
 * 보컬로이드 대표색. 랭킹·커뮤니티 등에서 순환 도트로 규칙 있게 사용한다.
 * 미쿠 청록 → 린 옐로 → 루카 핑크 → KAITO 블루 → MEIKO 레드
 */
export const CHARACTER_COLORS = [
  '#39C5BB', // 하츠네 미쿠
  '#F5C518', // 카가미네 린
  '#FF7BAC', // 메구리네 루카
  '#3B6FD4', // KAITO
  '#D64541', // MEIKO
] as const;

export function characterColor(index: number): string {
  return CHARACTER_COLORS[index % CHARACTER_COLORS.length];
}
