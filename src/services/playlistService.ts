import prisma from "@/lib/prisma";
import { unstable_cache } from "next/cache";
import { normalizeYouTubePlaylistId } from "@/lib/validation";

export interface VocaPlaylist {
  id: string; // playlist_id (외부 ID)
  platform: 'youtube';
  title: string; // name -> title로 매핑
  description?: string;
  creator?: string;
  isSlider: boolean;
}

export const getVocaPlaylists = unstable_cache(
  async (): Promise<VocaPlaylist[]> => {
    // 스포티파이는 정책상 타인 플레이리스트 곡 조회가 막혀 공개 페이지에서 제외한다.
    // DB 행은 남겨두므로 정책이 바뀌면 이 필터만 풀면 된다.
    const playlists = await prisma.vocaPlaylist.findMany({
      where: { platform: 'youtube' },
      orderBy: [
        { order: 'asc' }, // 순서 기준 정렬
        { id: 'desc' }
      ],
    });

    return playlists.map((pl) => ({
      id: normalizeYouTubePlaylistId(pl.playlist_id) ?? pl.playlist_id,
      platform: 'youtube',
      title: pl.name,
      description: pl.description || undefined,
      creator: pl.creator || undefined,
      isSlider: pl.is_slider,
    }));
  },
  ['voca-playlists-list-youtube-only-v2'],
  { 
    revalidate: 21600,
    tags: ['voca-playlists']
  }
);
