import type { Metadata } from 'next';
import { createPageMetadata, SITE_TITLE_NAME } from '@/lib/seo';

// VocaDB Cloudflare가 미국 리전 함수 IP에 403 챌린지를 걸어 앨범이 비는 문제 방지 (랭킹 API와 동일).
export const preferredRegion = 'icn1';

export const metadata: Metadata = createPageMetadata({
  path: '/',
  // 루트 레이아웃과 같은 세그먼트라 title template이 적용되지 않아 전체 제목을 직접 쓴다.
  title: `메인 | ${SITE_TITLE_NAME}`,
  absoluteTitle: true,
  description:
    '하츠네 미쿠와 보컬로이드 팬들을 위한 비공식 팬 사이트입니다. 오늘의 추천곡, 신곡·명곡 랭킹, 추천 앨범과 플레이리스트, 이벤트 일정을 확인하세요.',
  keywords: ['보컬로이드 추천곡', '보컬로이드 랭킹', '신곡 랭킹', '명곡 랭킹', '하츠네 미쿠', '보컬로이드'],
});

import { YouTubeSlider } from '@/components/YouTubeSlider';
import { MikuIntroduction } from '@/components/MikuIntroduction';
import { EventSchedule } from '@/components/EventSchedule';
import { RankingComponent } from '@/components/RankingComponent';
import { MikuBirthdayConfetti } from '@/components/MikuBirthdayConfetti';
import { VocaloidCommunity } from '@/components/VocaloidCommunity';
import { SectionHeader } from '@/components/SectionHeader';
import { Marquee } from '@/components/Marquee';
import { Reveal } from '@/components/Reveal';
import { getVocaEvents } from '@/services/eventService';
import { getVocaPicks } from '@/services/pickService';
import { getVocaCommunities } from '@/services/communityService';
import { getVocaBirthdays } from '@/services/birthdayService';
import { getVocaAlbums } from '@/services/albumService';
import { getVocaPlaylists } from '@/services/playlistService';
import { HomePlaylistWidget } from '@/components/HomePlaylistWidget';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export default async function Home() {
  const [events, picks, communities, birthdays, albums, playlists] =
    await Promise.all([
      getVocaEvents(),
      getVocaPicks(),
      getVocaCommunities(),
      getVocaBirthdays(),
      getVocaAlbums(),
      getVocaPlaylists(),
    ]);
  const featuredAlbums = albums
    .filter((album) => album.isFeatured)
    .sort((a, b) => a.order - b.order || b.id - a.id)
    .slice(0, 4);
  // 추천 플레이리스트: 플레이리스트 페이지 추천 플리와 같은 기준(isSlider 최대 3개, 순서순)
  const featuredPlaylists = playlists.filter((p) => p.isSlider).slice(0, 3);

  return (
    <>
      {/* 오늘의 추천곡: 현재 곡 썸네일을 블러해 까는 앰비언트 배경 (YouTubeSlider 내부) */}
      <section className="relative overflow-hidden bg-[var(--bg)]">
        <YouTubeSlider picks={picks} />
      </section>

      <div className="overflow-x-clip py-3">
        <Marquee variant="mint" tilt="-rotate-[1deg]" />
      </div>

      {/* 신곡 랭킹: 최근 90일 */}
      <section>
        <div className="site-container py-12 md:py-16">
          <Reveal>
            <SectionHeader
              word="NEW"
              title="신곡 랭킹"
              description="최근 3개월 안에 발표된 인기곡을 확인하세요"
            />
            <RankingComponent period="recent" showMoreLink />
          </Reveal>
        </div>
      </section>

      {/* 전체 보카로곡 랭킹: 테마 연동 배경 (라이트 옅은 민트 / 다크 짙은 청록) */}
      <section className="bg-[var(--mint-band)]">
        <div className="site-container py-12 md:py-16">
          <Reveal>
            <SectionHeader
              word="RANKING"
              title="명곡 랭킹"
              description="오래도록 사랑받는 보카로 명곡을 들어보세요"
            />
            <RankingComponent period="all" />
          </Reveal>
        </div>
      </section>

      <div className="overflow-x-clip py-3">
        <Marquee
          variant="pink"
          tilt="rotate-[1deg]"
          items={[
            'EVENT',
            '39AREA',
            'COMMUNITY',
            'HATSUNE MIKU',
            'VOCALOID',
            '39',
          ]}
        />
      </div>

      {/* 큐레이터 앨범: 추천 노출 앨범이 있을 때만 표시 */}
      {featuredAlbums.length > 0 && (
        <section>
          <div className="site-container py-12 md:py-16">
            <Reveal>
              <SectionHeader
                word="ALBUMS"
                title="추천 앨범"
                description="엄선한 보카로 앨범을 소개합니다"
              />
              <ul className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-4">
                {featuredAlbums.map((album) => (
                  <li key={album.id}>
                    <Link
                      href={`/albums#album-${album.vocadbId}`}
                      className="group block"
                    >
                      {album.coverUrl ? (
                        <Image
                          src={album.coverUrl}
                          alt={`${album.name} 커버`}
                          width={480}
                          height={480}
                          className="aspect-square w-full rounded-xl object-cover ring-[1.5px] ring-black/10 transition-transform duration-200 group-hover:-translate-y-1 dark:ring-white/10"
                        />
                      ) : (
                        <div
                          aria-hidden
                          className="flex aspect-square w-full items-center justify-center rounded-xl bg-[var(--mint-band)] text-3xl font-black text-[var(--accent)] transition-transform duration-200 group-hover:-translate-y-1"
                        >
                          ♪
                        </div>
                      )}
                      <p className="mt-3 truncate text-[15px] font-extrabold tracking-tight text-[var(--ink)]">
                        {album.name}
                      </p>
                      <p className="mt-0.5 truncate text-[13px] text-[var(--muted)]">
                        {album.artistString}
                      </p>
                      {album.comment && (
                        <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed break-keep text-[var(--muted)]">
                          {album.comment}
                        </p>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex justify-end">
                <Link
                  href="/albums"
                  className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-neutral-300 px-5 py-2.5 text-sm font-bold text-neutral-800 transition-colors hover:border-miku-400 hover:text-miku-600 dark:border-[var(--line)] dark:text-neutral-100 dark:hover:text-miku-400"
                >
                  앨범 보기
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* 추천 플레이리스트: 추천(isSlider) 플레이리스트가 있을 때만 표시 */}
      {featuredPlaylists.length > 0 && (
        <section className="border-t border-[var(--line)]">
          <div className="site-container py-12 md:py-16">
            <Reveal>
              <SectionHeader
                word="PLAYLIST"
                title="추천 플레이리스트"
                description="큐레이터가 골라둔 보카로 플리를 만나보세요"
              />
              <HomePlaylistWidget playlists={featuredPlaylists} />
              <div className="mt-8 flex justify-end">
                <Link
                  href="/playlists"
                  className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-neutral-300 px-5 py-2.5 text-sm font-bold text-neutral-800 transition-colors hover:border-miku-400 hover:text-miku-600 dark:border-[var(--line)] dark:text-neutral-100 dark:hover:text-miku-400"
                >
                  플레이리스트 보기
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* 이벤트: 전체 너비 섹션 */}
      <section className="border-t border-[var(--line)]">
        <div className="site-container py-12 md:py-16">
          <Reveal>
            <SectionHeader
              word="EVENT"
              title="다가오는 이벤트"
              description="보컬로이드 관련 이벤트 일정을 안내합니다"
            />
            <EventSchedule events={events} />
          </Reveal>
        </div>
      </section>

      {/* 커뮤니티: 전체 너비 섹션 (이벤트와 분리) */}
      <section className="border-t border-[var(--line)] bg-[var(--bg)]">
        <div className="site-container py-12 md:py-16">
          <Reveal>
            <SectionHeader
              word="COMMUNITY"
              title="커뮤니티"
              description="보컬로이드 커뮤니티를 확인하세요"
            />
            <VocaloidCommunity communities={communities} />
          </Reveal>
        </div>
      </section>

      {/* 소개: 타이틀 → 일러스트 → 콘텐츠 */}
      <section className="bg-[var(--mint-band)]">
        <div className="site-container py-6 md:py-8">
          <Reveal>
            <p className="mb-2 text-xs font-extrabold tracking-[0.14em] text-[var(--accent)]">
              CV01<span className="mx-1.5 text-miku-400">/</span>VIRTUAL SINGER<span className="mx-1.5 text-miku-400">/</span>2007.08.31
            </p>
            <h2 className="text-[1.375rem] font-extrabold tracking-tight text-neutral-900 dark:text-neutral-50 md:text-2xl">미쿠를 소개합니다</h2>
            <MikuIntroduction />
          </Reveal>
        </div>
      </section>

      {/* 생일 팝업 + 폭죽 */}
      <MikuBirthdayConfetti
        birthdays={birthdays}
        previewEnabled={process.env.VERCEL_ENV !== 'production'}
      />
    </>
  );
}
