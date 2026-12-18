import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seo';

// 공개 페이지 목록. 어드민·API·인증 경로는 robots.ts에서 차단한다.
// 뉴스(/news)는 점검 안내 페이지라 우선순위를 낮게 둔다.
const PUBLIC_PAGES: Array<{
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'];
  priority: number;
}> = [
  { path: '', changeFrequency: 'daily', priority: 1 },
  { path: '/music', changeFrequency: 'daily', priority: 0.9 },
  { path: '/playlists', changeFrequency: 'weekly', priority: 0.8 },
  { path: '/albums', changeFrequency: 'weekly', priority: 0.8 },
  { path: '/event', changeFrequency: 'daily', priority: 0.9 },
  { path: '/gallery', changeFrequency: 'weekly', priority: 0.7 },
  { path: '/about', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/news', changeFrequency: 'monthly', priority: 0.3 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC_PAGES.map(({ path, changeFrequency, priority }) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency,
    priority,
  }));
}
