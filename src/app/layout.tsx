import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import localFont from 'next/font/local'
import { ScrollToTopButton } from '@/components/ScrollToTopButton';
import { getVocaBirthdays } from "@/services/birthdayService";
import { getVocaSites } from "@/services/siteService";
import AuthProvider from "@/components/AuthProvider";
import { PageShell } from "@/components/PageShell";
import { SiteChrome } from "@/components/SiteChrome";
import { Analytics } from "@vercel/analytics/next";

// FOUC 방지: 렌더 전에 저장된 테마(localStorage) 또는 시스템 설정을 적용한다.
const themeInitScript = `(function(){try{var t=localStorage.getItem('hatsunemiku-theme');var d=t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',d);document.documentElement.style.colorScheme=d?'dark':'light';}catch(e){}})();`;

const siteConfig = {
  title: "Hatsunemiku.me",
  description: "하츠네 미쿠와 보컬로이드 팬들을 위한 비공식 팬 사이트입니다. 최신 인기곡, 이벤트, 커뮤니티 정보를 확인하세요.",
  url: "https://hatsunemiku.me",
  keywords: ["하츠네 미쿠", "보컬로이드", "Hatsune Miku", "Vocaloid"],
  author: "39AREA",
  ogImage: "https://hatsunemiku.me/og_image.png",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.title,
    template: `%s | ${siteConfig.title}`,
  },
  description: siteConfig.description,
  keywords: siteConfig.keywords,
  authors: [{ name: siteConfig.author, url: siteConfig.url }],
  creator: siteConfig.author,
  
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }, "/favicon.ico"],
  },

  openGraph: {
    type: "website",
    locale: "ko_KR",
    url: siteConfig.url,
    title: siteConfig.title,
    description: siteConfig.description,
    siteName: siteConfig.title,
    images: [
      {
        url: siteConfig.ogImage,
        width: 800,
        height: 600,
        alt: siteConfig.title,
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: siteConfig.title,
    description: siteConfig.description,
    images: [siteConfig.ogImage],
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
  const [birthdays, sites] = await Promise.all([
    getVocaBirthdays(),
    getVocaSites(),
  ]);

  return (
    <html
      lang="ko"
      className={`${pretendard.variable} scroll-smooth`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <AuthProvider>
          <div className="relative flex min-h-screen flex-col">
            <SiteChrome><Header /></SiteChrome>
            <main className="flex-1">
              <PageShell>{children}</PageShell>
            </main>
            <SiteChrome><Footer birthdays={birthdays} sites={sites} /></SiteChrome>
            <SiteChrome><ScrollToTopButton /></SiteChrome>
            <Analytics />
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}
