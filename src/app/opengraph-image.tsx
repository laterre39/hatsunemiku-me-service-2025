import { ImageResponse } from 'next/og';

/**
 * OG 이미지 (1200×630) 동적 생성.
 * 로고 마크(민트 배지 + 피아노롤 노트 세 개)와 사이트명을 그린다.
 * 바이너리 파일을 저장소에 두지 않아 로고 변경 시 자동으로 따라간다
 * (PWA 아이콘과 같은 방식).
 */
export const alt = 'Vocaloid.me — 보컬로이드 추천곡과 랭킹';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const LOGO_SIZE = 190;
const unit = LOGO_SIZE / 56;

const note = (x: number, y: number, w: number, h: number, color: string) => (
  <div
    style={{
      position: 'absolute',
      left: x * unit,
      top: y * unit,
      width: w * unit,
      height: h * unit,
      borderRadius: 4.5 * unit,
      backgroundColor: color,
    }}
  />
);

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#111111',
        }}
      >
        {/* 로고 마크 */}
        <div
          style={{
            position: 'relative',
            width: LOGO_SIZE,
            height: LOGO_SIZE,
            borderRadius: 14 * unit,
            backgroundColor: '#39C5BB',
            display: 'flex',
          }}
        >
          {note(13, 13, 9, 30, '#111111')}
          {note(25, 18, 9, 20, '#ffffff')}
          {note(37, 23, 9, 10, '#ff7bac')}
        </div>

        {/* 사이트명: 헤더 워드마크와 동일하게 Vocaloid 전체 볼드 + .me 민트.
            기본 폰트에 볼드가 없어(Pretendard woff2는 OG 렌더러 미지원)
            같은 색 그림자로 굵기를 보강한다. */}
        <div
          style={{
            display: 'flex',
            marginTop: 44,
            fontSize: 104,
            fontWeight: 800,
            letterSpacing: -2,
            lineHeight: 1,
          }}
        >
          <span style={{ color: '#ffffff', textShadow: '2px 0 #ffffff, -1px 0 #ffffff, 0 1px #ffffff' }}>Vocaloid</span>
          <span style={{ color: '#39C5BB', textShadow: '2px 0 #39C5BB, -1px 0 #39C5BB, 0 1px #39C5BB' }}>.me</span>
        </div>

        <div
          style={{
            marginTop: 30,
            fontSize: 30,
            fontWeight: 600,
            letterSpacing: 8,
            color: '#a3a3a3',
          }}
        >
          PICKS · RANKING · PLAYLIST · EVENTS
        </div>
      </div>
    ),
    { ...size },
  );
}
