import type { MetadataRoute } from 'next';

const BASE_URL = 'https://hatsunemiku.me';

// 공개 페이지 목록. 어드민·API·인증 경로는 robots.ts에서 차단한다.
const PUBLIC_PATHS = ['', '/about', '/music', '/playlists', '/albums', '/event', '/news', '/gallery'];

export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC_PATHS.map((path) => ({
    url: `${BASE_URL}${path}`,
    changeFrequency: path === '' ? 'daily' : 'weekly',
    priority: path === '' ? 1 : 0.8,
  }));
}
