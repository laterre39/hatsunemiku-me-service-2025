import { NextRequest, NextResponse } from 'next/server';
import { getPlaylistTracks } from '@/services/playlistTracksService';
import { getVocaPlaylists } from '@/services/playlistService';
import { normalizeYouTubePlaylistId } from '@/lib/validation';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const platform = searchParams.get('platform');
  const playlistId = normalizeYouTubePlaylistId(searchParams.get('playlistId'));

  if (!platform || !playlistId) {
    return NextResponse.json({ error: 'Platform and Playlist ID are required' }, { status: 400 });
  }

  if (platform !== 'youtube') {
    return NextResponse.json({ error: 'Unsupported platform' }, { status: 400 });
  }

  try {
    // 임의 플레이리스트 ID로 YouTube API 쿼터를 소진하는 남용을 막기 위해
    // DB에 등록된 유튜브 플레이리스트만 조회한다.
    const registered = await getVocaPlaylists();
    if (!registered.some((playlist) => playlist.id === playlistId)) {
      return NextResponse.json({ error: 'Playlist not found' }, { status: 404 });
    }

    const data = await getPlaylistTracks(playlistId);
    return NextResponse.json(data);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    console.error(`[API PLAYLIST] Error fetching ${platform} playlist (${playlistId}):`, errorMessage);
    return NextResponse.json({ error: `Failed to fetch ${platform} playlist` }, { status: 500 });
  }
}
