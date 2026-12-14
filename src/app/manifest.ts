import type { MetadataRoute } from 'next';

/** PWA manifest: 홈 화면에 앱처럼 추가할 수 있게 한다. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Hatsunemiku.me',
    short_name: 'Hatsunemiku.me',
    description:
      '하츠네 미쿠와 보컬로이드 팬들을 위한 비공식 팬 사이트입니다. 최신 인기곡, 이벤트, 커뮤니티 정보를 확인하세요.',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#39C5BB',
    lang: 'ko',
    icons: [
      {
        src: '/pwa-icon/192',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/pwa-icon/512',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
    ],
  };
}
