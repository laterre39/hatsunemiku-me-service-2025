import { ImageResponse } from 'next/og';

/**
 * Apple 터치 아이콘 (180×180) 동적 생성.
 * 파비콘(icon.svg)·PWA 아이콘과 같은 로고 마크를 그린다.
 */
export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

export default function AppleIcon() {
  const unit = size.width / 56;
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

  return new ImageResponse(
    (
      <div
        style={{
          position: 'relative',
          width: size.width,
          height: size.height,
          // iOS가 자체적으로 모서리를 둥글게 자르므로 배경은 꽉 채운다.
          backgroundColor: '#39C5BB',
          display: 'flex',
        }}
      >
        {note(13, 13, 9, 30, '#111111')}
        {note(25, 18, 9, 20, '#ffffff')}
        {note(37, 23, 9, 10, '#ff7bac')}
      </div>
    ),
    { ...size },
  );
}
