import type { Metadata } from 'next';
import { createPageMetadata } from '@/lib/seo';
import Image from 'next/image';
import { PageHeader } from '@/components/PageHeader';
import { getVocaAlbums } from '@/services/albumService';
import { AlbumListClient } from '@/components/AlbumListClient';

// VocaDB Cloudflare가 미국 리전 함수 IP에 403 챌린지를 걸어 앨범이 비는 문제 방지 (랭킹 API와 동일).
export const preferredRegion = 'icn1';

export const metadata: Metadata = createPageMetadata({
  path: '/albums',
  title: '보컬로이드 앨범 추천',
  description:
    '엄선한 보컬로이드 추천 앨범과 앨범 목록을 소개합니다. 대표 트랙과 듣기 링크를 확인하세요.',
  keywords: ['보컬로이드 앨범', '보컬로이드 앨범 추천', '하츠네 미쿠 앨범', '보카로 앨범'],
});

export default async function AlbumsPage() {
  const albums = await getVocaAlbums();
  // 추천 쇼케이스는 어드민에서 조정한 추천 순서, 전체 목록은 등록순.
  const featured = albums
    .filter((album) => album.isFeatured)
    .sort((a, b) => a.order - b.order || b.id - a.id)
    .slice(0, 5);
  const listAlbums = [...albums].sort((a, b) => a.id - b.id);

  return (
    <main>
      <PageHeader
        word="ALBUMS"
        title="앨범 소개"
        description="엄선한 보컬로이드 앨범을 소개합니다"
      />

      {featured.length > 0 && (
        <section aria-label="추천 앨범" className="mb-12">
          <h2 className="text-lg font-extrabold tracking-tight text-[var(--ink)]">
            추천 앨범
          </h2>
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {featured[0] && (
              <a
                href={`#album-${featured[0].vocadbId}`}
                className="group relative block overflow-hidden rounded-2xl ring-[1.5px] ring-black/10 dark:ring-white/10"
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
                  <div aria-hidden className="flex aspect-[4/3] w-full items-center justify-center bg-[var(--mint-band)] text-5xl font-black text-[var(--accent)]">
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
            <ul className="grid grid-cols-2 gap-4 sm:gap-5">
              {featured.slice(1).map((album) => (
                <li key={album.id}>
                  <a href={`#album-${album.vocadbId}`} className="group block">
                    {album.coverUrl ? (
                      <Image
                        src={album.coverUrl}
                        alt={`${album.name} 커버`}
                        width={360}
                        height={360}
                        className="aspect-square w-full rounded-xl object-cover ring-[1.5px] ring-black/10 transition-transform duration-200 group-hover:-translate-y-1 dark:ring-white/10"
                      />
                    ) : (
                      <div aria-hidden className="flex aspect-square w-full items-center justify-center rounded-xl bg-[var(--mint-band)] text-3xl font-black text-[var(--accent)]">
                        ♪
                      </div>
                    )}
                    <span className="mt-2.5 block truncate text-sm font-extrabold tracking-tight text-[var(--ink)]">
                      {album.name}
                    </span>
                    <span className="mt-0.5 block truncate text-[13px] text-[var(--muted)]">
                      {album.artistString}
                      {album.releaseYear ? ` · ${album.releaseYear}` : ''}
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
        <AlbumListClient albums={listAlbums} />
      )}
    </main>
  );
}
