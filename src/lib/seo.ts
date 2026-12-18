import type { Metadata } from 'next';

export const SITE_URL = 'https://vocaloid.me';
export const SITE_NAME = 'Vocaloid.me';
// 브라우저 탭 제목 접미사는 대문자로 표기한다 (예: 메인 | VOCALOID.ME, 소개 | VOCALOID.ME).
// OG·Twitter 공유 제목은 서브페이지에서 탭 제목을 따라가고, 메인만 VOCALOID.ME로 둔다.
export const SITE_TITLE_NAME = 'VOCALOID.ME';

// src/app/opengraph-image.tsx 동적 생성 (1200×630, 로고 마크 + 사이트명).
export const OG_IMAGE = {
  url: `${SITE_URL}/opengraph-image`,
  width: 1200,
  height: 630,
  alt: 'Vocaloid.me — 하츠네 미쿠와 보컬로이드 팬들을 위한 비공식 팬 사이트입니다.',
};

type PageMetadataOptions = {
  /** canonical 경로. 홈은 '/'. */
  path: string;
  title: string;
  description: string;
  keywords: string[];
  /** 홈처럼 제목 템플릿(| VOCALOID.ME)을 붙이지 않을 때. */
  absoluteTitle?: boolean;
};

/**
 * 공개 페이지 공통 메타데이터.
 * 페이지에서 openGraph를 따로 선언하면 레이아웃의 OG 이미지·로케일이
 * 이어지지 않으므로, canonical·OG·Twitter 카드를 한곳에서 완성한다.
 */
export function createPageMetadata({
  path,
  title,
  description,
  keywords,
  absoluteTitle = false,
}: PageMetadataOptions): Metadata {
  const url = path === '/' ? SITE_URL : `${SITE_URL}${path}`;
  // 공유 제목: 메인은 사이트명만, 서브페이지는 탭 제목과 동일하게 맞춘다.
  const shareTitle =
    path === '/'
      ? SITE_TITLE_NAME
      : absoluteTitle
        ? title
        : `${title} | ${SITE_TITLE_NAME}`;

  return {
    alternates: { canonical: path },
    title: absoluteTitle ? { absolute: title } : title,
    description,
    keywords,
    openGraph: {
      type: 'website',
      locale: 'ko_KR',
      url,
      title: shareTitle,
      description,
      siteName: SITE_TITLE_NAME,
      images: [OG_IMAGE],
    },
    twitter: {
      card: 'summary_large_image',
      title: shareTitle,
      description,
      images: [OG_IMAGE.url],
    },
  };
}
