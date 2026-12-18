import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import localFont from 'next/font/local'
import { ScrollToTopButton } from '@/components/ScrollToTopButton';
import { getVocaBirthdays } from "@/services/birthdayService";
import { getVocaSites } from "@/services/siteService";
import { getActivePromoPopups } from "@/services/promoPopupService";
import { PromoPopup } from "@/components/PromoPopup";
import AuthProvider from "@/components/AuthProvider";
import { MotionProvider } from "@/components/motion";
import { PageShell } from "@/components/PageShell";
import { SiteChrome } from "@/components/SiteChrome";
import { Analytics } from "@vercel/analytics/next";
import { OG_IMAGE, SITE_NAME, SITE_TITLE_NAME, SITE_URL } from "@/lib/seo";

// FOUC 방지: 렌더 전에 저장된 테마(localStorage) 또는 시스템 설정을 적용한다.
// 배경색까지 인라인으로 칠해야 CSS 로드 전 흰 화면이 순간 보이지 않는다.
const themeInitScript = `(function(){try{var t=localStorage.getItem('vocaloid-theme');var d=t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',d);document.documentElement.style.colorScheme=d?'dark':'light';document.documentElement.style.backgroundColor=d?'#0f0f0f':'#ffffff';}catch(e){}})();`;

const siteConfig = {
  title: SITE_NAME,
  description:
    "하츠네 미쿠와 보컬로이드 팬들을 위한 비공식 팬 사이트입니다. 오늘의 추천곡, 신곡·명곡 랭킹, 추천 앨범과 플레이리스트, 이벤트 일정을 확인하세요.",
  url: SITE_URL,
  keywords: [
    "보컬로이드",
    "하츠네 미쿠",
    "보컬로이드 추천곡",
    "보컬로이드 랭킹",
    "신곡 랭킹",
    "명곡 랭킹",
    "보카로 플리",
    "Vocaloid",
    "Hatsune Miku",
  ],
  author: "39AREA",
};

// 검색엔진 구조화 데이터. 실제 사이트·운영 정보만 담는다 (사이트 내 검색 기능이 없어 SearchAction은 넣지 않는다).
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: SITE_NAME,
      url: SITE_URL,
      description: siteConfig.description,
      inLanguage: "ko-KR",
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: siteConfig.author,
      url: SITE_URL,
      logo: `${SITE_URL}/icon.svg`,
      email: "contact@vocaloid.me",
    },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: SITE_TITLE_NAME,
    template: `%s | ${SITE_TITLE_NAME}`,
  },
  description: siteConfig.description,
  keywords: siteConfig.keywords,
  authors: [{ name: siteConfig.author, url: siteConfig.url }],
  creator: siteConfig.author,
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },

  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/apple-icon", sizes: "180x180", type: "image/png" }],
  },

  openGraph: {
    type: "website",
    locale: "ko_KR",
    url: siteConfig.url,
    title: siteConfig.title,
    description: siteConfig.description,
    siteName: siteConfig.title,
    images: [OG_IMAGE],
  },

  twitter: {
    card: "summary_large_image",
    title: siteConfig.title,
    description: siteConfig.description,
    images: [OG_IMAGE.url],
    creator: `@${siteConfig.author}`,
  },
};

const pretendard = localFont({
  src: '../assets/fonts/PretendardVariable.woff2',
  display: 'swap',
  weight: '45 920',
  variable: '--font-pretendard',
})

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // 푸터에 필요한 데이터 조회 (병렬 처리)
  const [birthdays, sites, promoPopups] = await Promise.all([
    getVocaBirthdays(),
    getVocaSites(),
    getActivePromoPopups(),
  ]);

  return (
    <html
      lang="ko"
      className={`${pretendard.variable} scroll-smooth`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
      </head>
      <body>
        <AuthProvider>
          <MotionProvider>
          <div className="relative flex min-h-screen flex-col">
            <SiteChrome><Header /></SiteChrome>
            <main className="flex-1">
              <PageShell>{children}</PageShell>
            </main>
            <SiteChrome><Footer birthdays={birthdays} sites={sites} /></SiteChrome>
            <SiteChrome><ScrollToTopButton /></SiteChrome>
            <SiteChrome>
              <PromoPopup popups={promoPopups} />
            </SiteChrome>
            <Analytics />
          </div>
          </MotionProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
