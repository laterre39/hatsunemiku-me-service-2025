import type { Metadata } from 'next';
import Image from 'next/image';
import { ExternalLink } from 'lucide-react';
import { PageHeader } from '@/components/PageHeader';
import { getVocaAlbums } from '@/services/albumService';

export const metadata: Metadata = {
  title: 'Albums',
  description: '큐레이터가 고른 보컬로이드 앨범을 소개합니다.',
  openGraph: {
    title: 'Albums | Hatsunemiku.me',
    description: '큐레이터가 고른 보컬로이드 앨범을 소개합니다.',
    url: 'https://hatsunemiku.me/albums',
  },
};

export default async function AlbumsPage() {
  const albums = await getVocaAlbums();
  const featured = albums.filter((album) => album.isFeatured).slice(0, 4);

  return (
    <main>
      <PageHeader
        word="ALBUMS"
        title="앨범 소개"
        description="큐레이터가 고른 보컬로이드 앨범"
      />

      {featured.length > 0 && (
        <section aria-label="추천 앨범" className="mb-12">
          <p className="text-[11px] font-extrabold tracking-[0.08em] text-[#0b6e66] dark:text-[#39c5bb]">
            CURATOR&apos;S PICK
          </p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-[var(--ink)]">
            추천 앨범
          </h2>
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {featured[0] && (
              <a
                href={`#album-${featured[0].vocadbId}`}
                className="group relative block overflow-hidden rounded-2xl ring-1 ring-black/10 dark:ring-white/10"
              >
                {featured[0].coverUrl ? (
                  <Image
                    src={featured[0].coverUrl}
                    alt={`${featured[0].name} 커버`}
                    width={720}
                    height={720}
                    className="aspect-[4/3] w-full object-cover transition-transform duration-300 group-hover:scale-[1.03] md:aspect-auto md:h-full md:min-h-[22rem]"
                  />
                ) : (
                  <div aria-hidden className="flex aspect-[4/3] w-full items-center justify-center bg-[#e9f7f5] text-5xl font-black text-[#0b6e66] dark:bg-[#0d2422] dark:text-[#39c5bb]">
                    ♪
                  </div>
                )}
                <span aria-hidden className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/75 via-black/35 to-transparent" />
                <span className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-6">
                  <span className="block truncate text-xl font-extrabold tracking-tight">
                    {featured[0].name}
                  </span>
                  <span className="mt-1 block truncate text-sm text-white/85">
                    {featured[0].artistString}
                    {featured[0].releaseYear ? ` · ${featured[0].releaseYear}` : ''}
                  </span>
                  {featured[0].comment && (
                    <span className="mt-2 line-clamp-2 block text-sm leading-relaxed break-keep text-white/90">
                      {featured[0].comment}
                    </span>
                  )}
                </span>
              </a>
            )}
            <ul className="flex flex-col divide-y divide-[var(--line)]">
              {featured.slice(1).map((album) => (
                <li key={album.id} className="flex-1">
                  <a
                    href={`#album-${album.vocadbId}`}
                    className="group flex h-full items-center gap-4 py-4 first:pt-0 last:pb-0"
                  >
                    {album.coverUrl ? (
                      <Image
                        src={album.coverUrl}
                        alt={`${album.name} 커버`}
                        width={240}
                        height={240}
                        className="aspect-square w-24 shrink-0 rounded-xl object-cover ring-1 ring-black/10 transition-transform duration-200 group-hover:-translate-y-0.5 sm:w-28 dark:ring-white/10"
                      />
                    ) : (
                      <div aria-hidden className="flex aspect-square w-24 shrink-0 items-center justify-center rounded-xl bg-[#e9f7f5] text-2xl font-black text-[#0b6e66] sm:w-28 dark:bg-[#0d2422] dark:text-[#39c5bb]">
                        ♪
                      </div>
                    )}
                    <span className="min-w-0">
                      <span className="block truncate text-base font-extrabold tracking-tight text-[var(--ink)]">
                        {album.name}
                      </span>
                      <span className="mt-0.5 block truncate text-[13px] text-[var(--muted)]">
                        {album.artistString}
                        {album.releaseYear ? ` · ${album.releaseYear}` : ''}
                      </span>
                      {album.comment && (
                        <span className="mt-1.5 line-clamp-2 block text-[13px] leading-relaxed break-keep text-[var(--muted)]">
                          {album.comment}
                        </span>
                      )}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {albums.length === 0 ? (
        <p className="py-16 text-center text-sm text-[var(--muted)]">
          아직 소개할 앨범이 없습니다.
        </p>
      ) : (
        <>
          <div className="mb-2 flex items-baseline gap-2.5 border-t border-[var(--line)] pt-10">
            <h2 className="text-2xl font-extrabold tracking-tight text-[var(--ink)]">
              앨범 목록
            </h2>
            <span className="text-sm font-bold text-[var(--muted)]">
              {albums.length}장
            </span>
          </div>
          <ul>
          {albums.map((album) => (
            <li
              key={album.id}
              id={`album-${album.vocadbId}`}
              className="grid scroll-mt-24 grid-cols-[96px_minmax(0,1fr)] gap-4 border-t border-[var(--line)] py-6 first:border-t-0 first:pt-0 sm:grid-cols-[140px_minmax(0,1fr)] sm:gap-6"
            >
              {album.coverUrl ? (
                <Image
                  src={album.coverUrl}
                  alt={`${album.name} 커버`}
                  width={280}
                  height={280}
                  className="aspect-square w-full rounded-xl object-cover ring-1 ring-black/10 dark:ring-white/10"
                />
              ) : (
                <div
                  aria-hidden
                  className="flex aspect-square w-full items-center justify-center rounded-xl bg-[#e9f7f5] text-2xl font-black text-[#0b6e66] dark:bg-[#0d2422] dark:text-[#39c5bb]"
                >
                  ♪
                </div>
              )}
              <div className="min-w-0">
                {album.isFeatured && (
                  <p className="text-[11px] font-extrabold tracking-[0.08em] text-[#0b6e66] dark:text-[#39c5bb]">
                    CURATOR&apos;S PICK
                  </p>
                )}
                <h2 className="mt-1 text-lg font-extrabold tracking-tight text-[var(--ink)] sm:text-xl">
                  {album.name}
                </h2>
                <p className="mt-1 text-sm text-[var(--muted)]">
                  {album.artistString}
                  {album.releaseYear ? ` · ${album.releaseYear}` : ''}
                </p>
                {album.comment && (
                  <p className="mt-3 max-w-2xl text-sm leading-[1.75] break-keep text-[var(--ink)]">
                    {album.comment}
                  </p>
                )}
                {album.tracks.length > 0 && (
                  <p className="mt-3 text-[13px] text-[var(--muted)]">
                    <span className="font-bold text-[var(--ink)]">
                      추천 트랙
                    </span>{' '}
                    {album.tracks
                      .slice(0, 3)
                      .map((track) => track.name)
                      .join(' / ')}
                  </p>
                )}
                {album.links.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {album.links.map((link) => (
                      <a
                        key={link.description}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[var(--line)] px-3 text-[13px] font-bold text-[var(--ink)] transition-colors hover:border-[#39c5bb] hover:text-[#0b6e66] dark:hover:text-[#39c5bb]"
                      >
                        {link.description}
                        <ExternalLink size={13} aria-hidden />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </li>
          ))}
          </ul>
        </>
      )}
    </main>
  );
}
