import type { Metadata } from "next";
import { cookies } from "next/headers";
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

// 테마 쿠키. 서버가 읽어 html에 dark 클래스와 배경색을 SSR로 렌더하므로
// hydration이 클래스를 지웠다 복구하는 사이의 라이트 번쩍임이 없다.
// ThemeToggle이 토글할 때 localStorage와 함께 같은 이름으로 저장한다.
const THEME_COOKIE_NAME = 'vocaloid-theme';

// 쿠키가 없을 때(첫 방문·기존 localStorage만 있는 경우) 렌더 전에
// 저장된 테마(localStorage) 또는 시스템 설정을 적용하고, 쿠키에도 기록해
// 다음 접속부터는 서버 렌더가 맞도록 한다.
const themeInitScript = `(function(){try{var t=localStorage.getItem('vocaloid-theme');var d=t==='dark'||(t!=='light'&&window.matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',d);document.documentElement.style.colorScheme=d?'dark':'light';document.documentElement.style.backgroundColor=d?'#0f0f0f':'#ffffff';if(t==='dark'||t==='light'){document.cookie='vocaloid-theme='+t+'; path=/; max-age=31536000; samesite=lax';}}catch(e){}})();`;

// CSS 파일 로드 전에도 html 배경이 테마색으로 고정되게 하는 critical style.
// body 배경(globals.css의 --bg)이 html 인라인 배경을 덮어 번쩍이지 않도록
// body는 투명하게 두고 html 배경이 비치게 한다 (값은 --bg와 동일).
const themeCriticalStyle = `html{background-color:#ffffff}html.dark{background-color:#0f0f0f}html body{background-color:transparent}`;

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
    siteName: SITE_TITLE_NAME,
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
  const [birthdays, sites, promoPopups, cookieStore] = await Promise.all([
    getVocaBirthdays(),
    getVocaSites(),
    getActivePromoPopups(),
    cookies(),
  ]);
  // 쿠키에 저장된 테마가 있으면 서버 렌더부터 dark 클래스와 배경색을 맞춰
  // hydration 불일치로 인한 라이트 번쩍임을 없앤다. 쿠키가 없으면
  // 인라인 스크립트가 localStorage/시스템 설정으로 적용한다.
  const themeCookie = cookieStore.get(THEME_COOKIE_NAME)?.value;
  const ssrDark = themeCookie === 'dark';
  const ssrThemeKnown = themeCookie === 'dark' || themeCookie === 'light';

  return (
    <html
      lang="ko"
      className={`${pretendard.variable} scroll-smooth${ssrDark ? ' dark' : ''}`}
      style={
        ssrThemeKnown
          ? {
              colorScheme: ssrDark ? 'dark' : 'light',
              backgroundColor: ssrDark ? '#0f0f0f' : '#ffffff',
            }
          : undefined
      }
      suppressHydrationWarning
    >
      <head>
        <style dangerouslySetInnerHTML={{ __html: themeCriticalStyle }} />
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
