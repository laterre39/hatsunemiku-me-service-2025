'use client';

import { useRouter } from 'next/navigation';
import FeaturedPlaylists from './FeaturedPlaylists';
import type { VocaPlaylist } from '@/services/playlistService';

interface HomePlaylistWidgetProps {
  playlists: VocaPlaylist[];
}

/**
 * 메인 추천 플레이리스트 위젯.
 * 플레이리스트 페이지의 추천 카드(PlaylistCardFeatured)를 그대로 재사용하고,
 * '플레이리스트 보기'는 플레이리스트 페이지의 해당 카드로 이동한다.
 */
export function HomePlaylistWidget({ playlists }: HomePlaylistWidgetProps) {
  const router = useRouter();

  return (
    <FeaturedPlaylists
      playlists={playlists}
      onMoveToPlaylist={(playlistId, platform) => {
        router.push(`/playlists#playlist-${platform}-${playlistId}`);
      }}
    />
  );
}
