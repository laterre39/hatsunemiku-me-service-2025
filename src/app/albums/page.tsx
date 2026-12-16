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
        <section aria-label="엄선 앨범" className="mb-10 rounded-2xl bg-[#e9f7f5] p-5 sm:p-7 dark:bg-[#0d2422]">
          <p className="text-[11px] font-extrabold tracking-[0.08em] text-[#0b6e66] dark:text-[#39c5bb]">
            CURATOR&apos;S PICK
          </p>
          <h2 className="mt-1 text-xl font-extrabold tracking-tight text-[var(--ink)]">
            엄선 앨범
          </h2>
          <ul className="mt-5 grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-4">
            {featured.map((album) => (
              <li key={album.id}>
                <a href={`#album-${album.vocadbId}`} className="group block">
                  {album.coverUrl ? (
                    <Image
                      src={album.coverUrl}
                      alt={`${album.name} 커버`}
                      width={480}
                      height={480}
                      className="aspect-square w-full rounded-xl object-cover ring-1 ring-black/10 transition-transform duration-200 group-hover:-translate-y-1 dark:ring-white/10"
                    />
                  ) : (
                    <div aria-hidden className="flex aspect-square w-full items-center justify-center rounded-xl bg-white text-3xl font-black text-[#0b6e66] dark:bg-[#1c1c1c] dark:text-[#39c5bb]">
                      ♪
                    </div>
                  )}
                  <p className="mt-3 truncate text-[15px] font-extrabold tracking-tight text-[var(--ink)]">
                    {album.name}
                  </p>
                  <p className="mt-0.5 truncate text-[13px] text-[var(--muted)]">
                    {album.artistString}
                  </p>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      {albums.length === 0 ? (
        <p className="py-16 text-center text-sm text-[var(--muted)]">
          아직 소개할 앨범이 없습니다.
        </p>
      ) : (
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
      )}
    </main>
  );
}
