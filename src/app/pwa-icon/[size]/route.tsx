import { ImageResponse } from 'next/og';

/**
 * PWA 아이콘 PNG 동적 생성 (192/512).
 * 로고 마크(민트 배지 + 피아노롤 노트 세 개)와 같은 도형을 그린다.
 * 바이너리 파일을 저장소에 두지 않아 로고 변경 시 자동으로 따라간다.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ size: string }> },
) {
  const { size: sizeParam } = await params;
  const size = Number(sizeParam);
  if (size !== 192 && size !== 512) {
    return new Response('Not Found', { status: 404 });
  }

  const unit = size / 56;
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
          width: size,
          height: size,
          borderRadius: 14 * unit,
          backgroundColor: '#39C5BB',
          display: 'flex',
        }}
      >
        {note(13, 13, 9, 30, '#111111')}
        {note(25, 18, 9, 20, '#ffffff')}
        {note(37, 23, 9, 10, '#ff7bac')}
      </div>
    ),
    { width: size, height: size },
  );
}
